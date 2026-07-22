//! Native source scanning and Node.js bindings for TeaCSS.

mod extractor;
mod source_index;

use napi::{Error, Status, bindgen_prelude::Utf16String};
use napi_derive::napi;

use extractor::extract_candidates as extract_core_candidates;
use source_index::{CandidateDelta as CoreCandidateDelta, Source, SourceIndex};

#[derive(Debug)]
#[napi(object)]
pub struct SourceInput {
    pub id: Utf16String,
    pub content: Utf16String,
}

#[derive(Debug)]
#[napi(object)]
pub struct CandidateDelta {
    pub added: Vec<String>,
    pub removed: Vec<String>,
}

impl From<CoreCandidateDelta> for CandidateDelta {
    fn from(delta: CoreCandidateDelta) -> Self {
        Self {
            added: delta.added,
            removed: delta.removed,
        }
    }
}

fn decode_utf16(value: Utf16String, field: &str) -> napi::Result<String> {
    if value.iter().all(|&unit| unit <= 0x7f) {
        let bytes = value.iter().map(|&unit| unit as u8).collect();
        return Ok(String::from_utf8(bytes).expect("ASCII code units are valid UTF-8"));
    }

    String::from_utf16(&value).map_err(|_| {
        Error::new(
            Status::InvalidArg,
            format!("{field} must be well-formed UTF-16"),
        )
    })
}

#[derive(Default)]
#[napi]
pub struct Scanner {
    index: SourceIndex,
}

#[napi]
impl Scanner {
    #[napi(constructor)]
    pub fn new() -> Self {
        Self::default()
    }

    #[napi(js_name = "updateSources")]
    pub fn update_sources(&mut self, sources: Vec<SourceInput>) -> napi::Result<CandidateDelta> {
        let sources = sources
            .into_iter()
            .map(|source| {
                Ok(Source::new(
                    decode_utf16(source.id, "source id")?,
                    decode_utf16(source.content, "source content")?,
                ))
            })
            .collect::<napi::Result<Vec<_>>>()?;

        Ok(self.index.update_sources(&sources).into())
    }

    #[napi(js_name = "removeSource")]
    pub fn remove_source(&mut self, id: Utf16String) -> napi::Result<CandidateDelta> {
        let id = decode_utf16(id, "source id")?;
        Ok(self.index.remove_source(&id).into())
    }

    #[napi(js_name = "getAllCandidates")]
    pub fn get_all_candidates(&self) -> Vec<String> {
        self.index.get_all_candidates()
    }
}

#[napi(js_name = "extractCandidates")]
pub fn extract_candidates(content: Utf16String) -> napi::Result<Vec<String>> {
    let content = decode_utf16(content, "content")?;
    Ok(extract_core_candidates(&content))
}

#[cfg(test)]
#[path = "../tests/extract_candidates.rs"]
mod extract_candidates_tests;

#[cfg(test)]
#[path = "../tests/source_index.rs"]
mod source_index_tests;

#[cfg(test)]
mod tests {
    use super::{CandidateDelta, Scanner, SourceInput, Utf16String, extract_candidates};

    #[test]
    fn exposes_candidate_extraction() {
        assert_eq!(
            extract_candidates(utf16("p:4 m:2")).expect("valid UTF-16 is accepted"),
            vec!["p:4".to_owned(), "m:2".to_owned()]
        );
    }

    #[test]
    fn reports_only_global_candidate_changes() {
        let mut scanner = Scanner::new();

        let initial = scanner
            .update_sources(vec![SourceInput {
                id: utf16("first"),
                content: utf16("p:4 m:2"),
            }])
            .expect("valid UTF-16 is accepted");
        assert_delta(initial, &["p:4", "m:2"], &[]);

        let shared = scanner
            .update_sources(vec![SourceInput {
                id: utf16("second"),
                content: utf16("p:4 d:flex"),
            }])
            .expect("valid UTF-16 is accepted");
        assert_delta(shared, &["d:flex"], &[]);

        let updated = scanner
            .update_sources(vec![SourceInput {
                id: utf16("first"),
                content: utf16("text-color:red-500"),
            }])
            .expect("valid UTF-16 is accepted");
        assert_delta(updated, &["text-color:red-500"], &["m:2"]);
        assert_eq!(
            scanner.get_all_candidates(),
            vec![
                "text-color:red-500".to_owned(),
                "p:4".to_owned(),
                "d:flex".to_owned(),
            ]
        );

        let removed = scanner
            .remove_source(utf16("second"))
            .expect("valid UTF-16 is accepted");
        assert_delta(removed, &[], &["p:4", "d:flex"]);
        assert_eq!(
            scanner.get_all_candidates(),
            vec!["text-color:red-500".to_owned()]
        );
    }

    #[test]
    fn rejects_malformed_utf16_before_mutating_the_scanner() {
        let mut scanner = Scanner::new();
        scanner
            .update_sources(vec![SourceInput {
                id: utf16("stable"),
                content: utf16("stable"),
            }])
            .expect("valid UTF-16 is accepted");

        let result = scanner.update_sources(vec![
            SourceInput {
                id: utf16("new"),
                content: utf16("new"),
            },
            SourceInput {
                id: vec![0xd800].into(),
                content: utf16("invalid"),
            },
        ]);

        assert!(result.is_err());
        assert_eq!(scanner.get_all_candidates(), ["stable"]);
    }

    fn utf16(value: &str) -> Utf16String {
        value.to_owned().into()
    }

    fn assert_delta(delta: CandidateDelta, added: &[&str], removed: &[&str]) {
        assert_eq!(delta.added, owned(added));
        assert_eq!(delta.removed, owned(removed));
    }

    fn owned(values: &[&str]) -> Vec<String> {
        values.iter().map(|value| (*value).to_owned()).collect()
    }
}
