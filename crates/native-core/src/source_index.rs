use std::collections::{HashMap, HashSet};

use crate::extract_candidates;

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
    source_candidates: HashMap<String, Vec<String>>,
    reference_counts: HashMap<String, usize>,
}

impl SourceIndex {
    pub fn new() -> Self {
        Self::default()
    }

    /// Add or replace a batch of sources and return global membership changes.
    /// Repeated IDs in one batch use the final source value.
    pub fn update_sources(&mut self, sources: &[Source]) -> CandidateDelta {
        let mut replacements = Vec::<(String, Vec<String>)>::with_capacity(sources.len());
        let mut replacement_positions: HashMap<String, usize> =
            HashMap::with_capacity(sources.len());
        for source in sources {
            let candidates = deduplicate(extract_candidates(&source.code));
            if let Some(&position) = replacement_positions.get(&source.id) {
                replacements[position].1 = candidates;
            } else {
                replacement_positions.insert(source.id.clone(), replacements.len());
                replacements.push((source.id.clone(), candidates));
            }
        }

        let mut previously_present = HashSet::new();
        let mut old_order = Vec::new();
        let mut old_seen = HashSet::new();
        let mut new_order = Vec::new();
        let mut new_seen = HashSet::new();
        for (id, candidates) in &replacements {
            if let Some(previous) = self.source_candidates.get(id) {
                for candidate in previous {
                    if old_seen.insert(candidate.clone()) {
                        old_order.push(candidate.clone());
                    }
                    if self.reference_counts.contains_key(candidate) {
                        previously_present.insert(candidate.clone());
                    }
                }
            }
            for candidate in candidates {
                if new_seen.insert(candidate.clone()) {
                    new_order.push(candidate.clone());
                }
                if self.reference_counts.contains_key(candidate) {
                    previously_present.insert(candidate.clone());
                }
            }
        }

        for (id, candidates) in replacements {
            if let Some(previous) = self.source_candidates.remove(&id) {
                for candidate in previous {
                    self.decrement_reference(&candidate);
                }
            } else {
                self.source_order.push(id.clone());
            }
            for candidate in &candidates {
                *self.reference_counts.entry(candidate.clone()).or_default() += 1;
            }
            self.source_candidates.insert(id, candidates);
        }

        CandidateDelta {
            added: new_order
                .into_iter()
                .filter(|candidate| {
                    !previously_present.contains(candidate)
                        && self.reference_counts.contains_key(candidate)
                })
                .collect(),
            removed: old_order
                .into_iter()
                .filter(|candidate| {
                    previously_present.contains(candidate)
                        && !self.reference_counts.contains_key(candidate)
                })
                .collect(),
        }
    }

    /// Remove one source and return candidates that lost their final reference.
    pub fn remove_source(&mut self, id: &str) -> CandidateDelta {
        let Some(candidates) = self.source_candidates.remove(id) else {
            return CandidateDelta::default();
        };
        self.source_order.retain(|source_id| source_id != id);

        let mut removed = Vec::new();
        for candidate in candidates {
            if self.decrement_reference(&candidate) {
                removed.push(candidate);
            }
        }
        CandidateDelta {
            added: Vec::new(),
            removed,
        }
    }

    /// Return globally unique candidates in source and first-occurrence order.
    pub fn get_all_candidates(&self) -> Vec<String> {
        let mut seen = HashSet::new();
        let mut candidates = Vec::new();
        for source_id in &self.source_order {
            let Some(source_candidates) = self.source_candidates.get(source_id) else {
                continue;
            };
            for candidate in source_candidates {
                if seen.insert(candidate.as_str()) {
                    candidates.push(candidate.clone());
                }
            }
        }
        candidates
    }

    fn decrement_reference(&mut self, candidate: &str) -> bool {
        match self.reference_counts.get_mut(candidate) {
            Some(reference_count) if *reference_count > 1 => {
                *reference_count -= 1;
                false
            }
            Some(_) => {
                self.reference_counts.remove(candidate);
                true
            }
            None => false,
        }
    }
}

fn deduplicate(candidates: Vec<String>) -> Vec<String> {
    let mut seen = HashSet::new();
    candidates
        .into_iter()
        .filter(|candidate| seen.insert(candidate.clone()))
        .collect()
}
