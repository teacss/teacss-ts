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
