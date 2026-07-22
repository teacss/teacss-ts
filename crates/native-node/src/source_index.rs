use std::{borrow::Cow, hash::BuildHasher};

use rayon::prelude::*;
use rustc_hash::{FxBuildHasher, FxHashMap, FxHashSet};

use crate::extractor::{CandidateSpan, extract_candidate_spans, visit_candidates};

// Keep HMR-sized updates on the allocation-light visitor path. Source spans
// and Rayon only amortize their setup cost across a wide, sufficiently large batch.
const PARALLEL_SOURCE_THRESHOLD: usize = 8;
const PARALLEL_BYTE_THRESHOLD: usize = 256 * 1024;

fn has_parallel_work(source_count: usize, total_bytes: usize) -> bool {
    source_count >= PARALLEL_SOURCE_THRESHOLD && total_bytes >= PARALLEL_BYTE_THRESHOLD
}

fn has_parallel_threads(thread_count: usize) -> bool {
    thread_count > 1
}

/// A source document to add to or replace in a [`SourceIndex`].
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Source {
    pub id: String,
    pub code: String,
}

impl Source {
    pub fn new(id: impl Into<String>, code: impl Into<String>) -> Self {
        Self {
            id: id.into(),
            code: code.into(),
        }
    }
}

/// Candidates whose global presence changed after an index operation.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct CandidateDelta {
    pub added: Vec<String>,
    pub removed: Vec<String>,
}

/// A source-aware candidate index with per-source deduplication and global
/// reference counts.
#[derive(Debug, Default)]
pub struct SourceIndex {
    source_order: Vec<String>,
    source_candidates: FxHashMap<String, Vec<CandidateId>>,
    candidate_ids: FxHashMap<u64, CandidateBucket>,
    candidates: Vec<Option<CandidateEntry>>,
    free_candidate_ids: Vec<CandidateId>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
struct CandidateId(usize);

#[derive(Debug)]
struct CandidateEntry {
    text: String,
    hash: u64,
    reference_count: usize,
}

#[derive(Debug, Clone, Copy)]
struct HashedCandidateSpan {
    span: CandidateSpan,
    hash: u64,
}

#[derive(Debug)]
struct PreparedCandidates<'a> {
    storage: Cow<'a, str>,
    candidates: Vec<HashedCandidateSpan>,
}

#[derive(Debug)]
enum LocalCandidateBucket {
    One(CandidateSpan),
    Collision(Vec<CandidateSpan>),
}

impl LocalCandidateBucket {
    fn iter(&self) -> impl Iterator<Item = CandidateSpan> + '_ {
        let (first, rest) = match self {
            Self::One(span) => (Some(*span), &[][..]),
            Self::Collision(spans) => (None, spans.as_slice()),
        };
        first.into_iter().chain(rest.iter().copied())
    }

    fn insert(&mut self, span: CandidateSpan) {
        match self {
            Self::One(existing) => *self = Self::Collision(vec![*existing, span]),
            Self::Collision(spans) => spans.push(span),
        }
    }
}

impl<'a> PreparedCandidates<'a> {
    fn extract(code: &'a str) -> Self {
        let extracted = extract_candidate_spans(code);
        let mut seen = FxHashMap::<u64, LocalCandidateBucket>::default();
        let mut candidates = Vec::new();

        for (span, candidate) in extracted.iter() {
            let hash = FxBuildHasher.hash_one(candidate);
            let duplicate = seen.get(&hash).is_some_and(|bucket| {
                bucket
                    .iter()
                    .any(|existing| extracted.candidate(existing) == candidate)
            });
            if duplicate {
                continue;
            }
            seen.entry(hash)
                .and_modify(|bucket| bucket.insert(span))
                .or_insert(LocalCandidateBucket::One(span));
            candidates.push(HashedCandidateSpan { span, hash });
        }

        Self {
            storage: extracted.into_storage(),
            candidates,
        }
    }

    fn candidate(&self, span: CandidateSpan) -> &str {
        &self.storage[span.start..span.end]
    }
}

#[derive(Debug)]
enum CandidateBucket {
    One(CandidateId),
    Collision(Vec<CandidateId>),
}

impl CandidateBucket {
    fn iter(&self) -> impl Iterator<Item = CandidateId> + '_ {
        let (first, rest) = match self {
            Self::One(candidate_id) => (Some(*candidate_id), &[][..]),
            Self::Collision(candidate_ids) => (None, candidate_ids.as_slice()),
        };
        first.into_iter().chain(rest.iter().copied())
    }

    fn insert(&mut self, candidate_id: CandidateId) {
        match self {
            Self::One(existing_id) => {
                *self = Self::Collision(vec![*existing_id, candidate_id]);
            }
            Self::Collision(candidate_ids) => candidate_ids.push(candidate_id),
        }
    }

    fn remove(&mut self, candidate_id: CandidateId) -> bool {
        match self {
            Self::One(existing_id) => {
                debug_assert_eq!(*existing_id, candidate_id);
                true
            }
            Self::Collision(candidate_ids) => {
                candidate_ids.retain(|&existing_id| existing_id != candidate_id);
                candidate_ids.is_empty()
            }
        }
    }
}

impl SourceIndex {
    #[cfg(test)]
    pub fn new() -> Self {
        Self::default()
    }

    /// Add or replace a batch of sources and return global membership changes.
    /// Repeated IDs in one batch use the final source value.
    pub fn update_sources(&mut self, sources: &[Source]) -> CandidateDelta {
        let mut replacement_sources = Vec::<(&str, &str)>::with_capacity(sources.len());
        let mut replacement_positions = FxHashMap::<&str, usize>::default();
        for source in sources {
            if let Some(&position) = replacement_positions.get(source.id.as_str()) {
                replacement_sources[position].1 = &source.code;
            } else {
                replacement_positions.insert(source.id.as_str(), replacement_sources.len());
                replacement_sources.push((&source.id, &source.code));
            }
        }

        let total_bytes = replacement_sources
            .iter()
            .fold(0usize, |total, (_, code)| total.saturating_add(code.len()));
        let replacements = if has_parallel_work(replacement_sources.len(), total_bytes)
            && has_parallel_threads(rayon::current_num_threads())
        {
            let prepared = replacement_sources
                .par_iter()
                .map(|(_, code)| PreparedCandidates::extract(code))
                .collect::<Vec<_>>();

            replacement_sources
                .into_iter()
                .zip(prepared)
                .map(|((id, _), candidates)| {
                    let candidate_ids = candidates
                        .candidates
                        .iter()
                        .map(|candidate| {
                            self.intern_candidate_hashed(
                                candidates.candidate(candidate.span),
                                candidate.hash,
                            )
                        })
                        .collect();
                    (id, candidate_ids)
                })
                .collect::<Vec<_>>()
        } else {
            replacement_sources
                .into_iter()
                .map(|(id, code)| (id, self.extract_candidate_ids(code)))
                .collect::<Vec<_>>()
        };

        let mut previously_present = FxHashSet::default();
        let mut old_order = Vec::new();
        let mut old_seen = FxHashSet::default();
        let mut new_order = Vec::new();
        let mut new_seen = FxHashSet::default();
        for (id, candidates) in &replacements {
            if let Some(previous) = self.source_candidates.get(*id) {
                for &candidate_id in previous {
                    if old_seen.insert(candidate_id) {
                        old_order.push(candidate_id);
                    }
                    if self.candidate(candidate_id).reference_count > 0 {
                        previously_present.insert(candidate_id);
                    }
                }
            }
            for &candidate_id in candidates {
                if new_seen.insert(candidate_id) {
                    new_order.push(candidate_id);
                }
                if self.candidate(candidate_id).reference_count > 0 {
                    previously_present.insert(candidate_id);
                }
            }
        }

        for (id, candidates) in replacements {
            let source_id =
                if let Some((source_id, previous)) = self.source_candidates.remove_entry(id) {
                    for candidate_id in previous {
                        self.decrement_reference(candidate_id);
                    }
                    source_id
                } else {
                    let source_id = id.to_owned();
                    self.source_order.push(source_id.clone());
                    source_id
                };
            for &candidate_id in &candidates {
                self.candidate_mut(candidate_id).reference_count += 1;
            }
            self.source_candidates.insert(source_id, candidates);
        }

        let added = new_order
            .into_iter()
            .filter(|candidate_id| {
                !previously_present.contains(candidate_id)
                    && self.candidate(*candidate_id).reference_count > 0
            })
            .map(|candidate_id| self.candidate(candidate_id).text.to_string())
            .collect();
        let removed_ids = old_order
            .into_iter()
            .filter(|candidate_id| {
                previously_present.contains(candidate_id)
                    && self.candidate(*candidate_id).reference_count == 0
            })
            .collect::<Vec<_>>();
        let removed = removed_ids
            .iter()
            .map(|&candidate_id| self.candidate(candidate_id).text.to_string())
            .collect();

        for candidate_id in removed_ids {
            self.reclaim_candidate(candidate_id);
        }

        CandidateDelta { added, removed }
    }

    /// Remove one source and return candidates that lost their final reference.
    pub fn remove_source(&mut self, id: &str) -> CandidateDelta {
        let Some(candidates) = self.source_candidates.remove(id) else {
            return CandidateDelta::default();
        };
        self.source_order.retain(|source_id| source_id != id);

        let mut removed = Vec::new();
        for candidate_id in candidates {
            if self.decrement_reference(candidate_id) {
                removed.push(self.candidate(candidate_id).text.to_string());
                self.reclaim_candidate(candidate_id);
            }
        }
        CandidateDelta {
            added: Vec::new(),
            removed,
        }
    }

    /// Return globally unique candidates in source and first-occurrence order.
    pub fn get_all_candidates(&self) -> Vec<String> {
        let mut seen = FxHashSet::default();
        let mut candidates = Vec::new();
        for source_id in &self.source_order {
            let Some(source_candidates) = self.source_candidates.get(source_id) else {
                continue;
            };
            for &candidate_id in source_candidates {
                if seen.insert(candidate_id) {
                    candidates.push(self.candidate(candidate_id).text.to_string());
                }
            }
        }
        candidates
    }

    fn extract_candidate_ids(&mut self, code: &str) -> Vec<CandidateId> {
        let mut seen = FxHashSet::default();
        let mut candidate_ids = Vec::new();
        visit_candidates(code, |candidate| {
            let candidate_id = self.intern_candidate(candidate);
            if seen.insert(candidate_id) {
                candidate_ids.push(candidate_id);
            }
        });
        candidate_ids
    }

    fn intern_candidate(&mut self, candidate: &str) -> CandidateId {
        let hash = FxBuildHasher.hash_one(candidate);
        self.intern_candidate_hashed(candidate, hash)
    }

    fn intern_candidate_hashed(&mut self, candidate: &str, hash: u64) -> CandidateId {
        if let Some(bucket) = self.candidate_ids.get(&hash) {
            for candidate_id in bucket.iter() {
                if self.candidate(candidate_id).text == candidate {
                    return candidate_id;
                }
            }
        }

        let candidate_id = self
            .free_candidate_ids
            .pop()
            .unwrap_or(CandidateId(self.candidates.len()));
        let entry = CandidateEntry {
            text: candidate.to_owned(),
            hash,
            reference_count: 0,
        };

        if candidate_id.0 == self.candidates.len() {
            self.candidates.push(Some(entry));
        } else {
            self.candidates[candidate_id.0] = Some(entry);
        }
        self.candidate_ids
            .entry(hash)
            .and_modify(|bucket| bucket.insert(candidate_id))
            .or_insert(CandidateBucket::One(candidate_id));
        candidate_id
    }

    fn candidate(&self, candidate_id: CandidateId) -> &CandidateEntry {
        self.candidates[candidate_id.0]
            .as_ref()
            .expect("live candidate IDs always reference an occupied slot")
    }

    fn candidate_mut(&mut self, candidate_id: CandidateId) -> &mut CandidateEntry {
        self.candidates[candidate_id.0]
            .as_mut()
            .expect("live candidate IDs always reference an occupied slot")
    }

    fn decrement_reference(&mut self, candidate_id: CandidateId) -> bool {
        let candidate = self.candidate_mut(candidate_id);
        debug_assert!(candidate.reference_count > 0);
        candidate.reference_count -= 1;
        candidate.reference_count == 0
    }

    fn reclaim_candidate(&mut self, candidate_id: CandidateId) {
        let candidate = self.candidates[candidate_id.0]
            .take()
            .expect("reclaimed candidate IDs always reference an occupied slot");
        debug_assert_eq!(candidate.reference_count, 0);
        let remove_bucket = self
            .candidate_ids
            .get_mut(&candidate.hash)
            .expect("interned candidates always have a hash bucket")
            .remove(candidate_id);
        if remove_bucket {
            self.candidate_ids.remove(&candidate.hash);
        }
        self.free_candidate_ids.push(candidate_id);
    }
}

#[cfg(test)]
mod tests {
    use super::{Source, SourceIndex, has_parallel_threads, has_parallel_work};

    #[test]
    fn reclaimed_candidate_slots_are_reused_during_source_churn() {
        let mut index = SourceIndex::new();

        for value in 0..100 {
            index.update_sources(&[Source::new("entry", format!("token:{value}"))]);
            index.remove_source("entry");
        }

        assert!(index.candidate_ids.is_empty());
        assert_eq!(index.candidates.len(), 1);
        assert_eq!(index.free_candidate_ids.len(), 1);
    }

    #[test]
    fn candidate_interner_preserves_hash_collisions_during_reclamation_and_reuse() {
        let mut index = SourceIndex::new();
        let first = index.intern_candidate_hashed("first", 7);
        let second = index.intern_candidate_hashed("second", 7);

        assert_ne!(first, second);
        assert_eq!(index.intern_candidate_hashed("first", 7), first);
        assert_eq!(index.intern_candidate_hashed("second", 7), second);

        index.reclaim_candidate(first);
        let reused = index.intern_candidate_hashed("reused", 7);
        assert_eq!(reused, first);
        assert_eq!(index.intern_candidate_hashed("second", 7), second);
        assert_eq!(index.intern_candidate_hashed("reused", 7), reused);

        index.reclaim_candidate(second);
        assert_eq!(index.intern_candidate_hashed("reused", 7), reused);
        index.reclaim_candidate(reused);
        assert!(index.candidate_ids.is_empty());
    }

    #[test]
    fn parallel_extraction_requires_enough_sources_bytes_and_threads() {
        assert!(!has_parallel_work(7, 256 * 1024));
        assert!(!has_parallel_work(8, 256 * 1024 - 1));
        assert!(has_parallel_work(8, 256 * 1024));
        assert!(!has_parallel_threads(1));
        assert!(has_parallel_threads(2));
    }
}
