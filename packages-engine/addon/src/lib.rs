//! Rust source scanning addon and Node.js bindings for TeaCSS.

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
#[path = "../tests/bindings.rs"]
mod binding_tests;

#[cfg(test)]
#[path = "../tests/extract_candidates.rs"]
mod extract_candidates_tests;

#[cfg(test)]
#[path = "../tests/source_index.rs"]
mod source_index_tests;
