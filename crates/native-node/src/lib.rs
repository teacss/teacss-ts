use napi_derive::napi;
use teacss_native_core::{
    CandidateDelta as CoreCandidateDelta, Source, SourceIndex,
    extract_candidates as extract_core_candidates,
};

#[derive(Debug)]
#[napi(object)]
pub struct SourceInput {
    pub id: String,
    pub content: String,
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
    pub fn update_sources(&mut self, sources: Vec<SourceInput>) -> CandidateDelta {
        let sources = sources
            .into_iter()
            .map(|source| Source::new(source.id, source.content))
            .collect::<Vec<_>>();

        self.index.update_sources(&sources).into()
    }

    #[napi(js_name = "removeSource")]
    pub fn remove_source(&mut self, id: String) -> CandidateDelta {
        self.index.remove_source(&id).into()
    }

    #[napi(js_name = "getAllCandidates")]
    pub fn get_all_candidates(&self) -> Vec<String> {
        self.index.get_all_candidates()
    }
}

#[napi(js_name = "extractCandidates")]
pub fn extract_candidates(content: String) -> Vec<String> {
    extract_core_candidates(&content)
}

#[cfg(test)]
mod tests {
    use super::{CandidateDelta, Scanner, SourceInput, extract_candidates};

    #[test]
    fn exposes_candidate_extraction() {
        assert_eq!(
            extract_candidates("p:4 m:2".to_owned()),
            vec!["p:4".to_owned(), "m:2".to_owned()]
        );
    }

    #[test]
    fn reports_only_global_candidate_changes() {
        let mut scanner = Scanner::new();

        let initial = scanner.update_sources(vec![SourceInput {
            id: "first".to_owned(),
            content: "p:4 m:2".to_owned(),
        }]);
        assert_delta(initial, &["p:4", "m:2"], &[]);

        let shared = scanner.update_sources(vec![SourceInput {
            id: "second".to_owned(),
            content: "p:4 d:flex".to_owned(),
        }]);
        assert_delta(shared, &["d:flex"], &[]);

        let updated = scanner.update_sources(vec![SourceInput {
            id: "first".to_owned(),
            content: "text-color:red-500".to_owned(),
        }]);
        assert_delta(updated, &["text-color:red-500"], &["m:2"]);
        assert_eq!(
            scanner.get_all_candidates(),
            vec![
                "text-color:red-500".to_owned(),
                "p:4".to_owned(),
                "d:flex".to_owned(),
            ]
        );

        let removed = scanner.remove_source("second".to_owned());
        assert_delta(removed, &[], &["p:4", "d:flex"]);
        assert_eq!(
            scanner.get_all_candidates(),
            vec!["text-color:red-500".to_owned()]
        );
    }

    fn assert_delta(delta: CandidateDelta, added: &[&str], removed: &[&str]) {
        assert_eq!(delta.added, owned(added));
        assert_eq!(delta.removed, owned(removed));
    }

    fn owned(values: &[&str]) -> Vec<String> {
        values.iter().map(|value| (*value).to_owned()).collect()
    }
}
