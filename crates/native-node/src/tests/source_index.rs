use crate::source_index::{CandidateDelta, Source, SourceIndex};

#[test]
fn updates_sources_and_returns_global_additions() {
    let mut index = SourceIndex::new();

    let delta = index.update_sources(&[
        Source::new("a.tsx", "p:4 p:4 m:2"),
        Source::new("b.tsx", "m:2 d:flex"),
    ]);

    assert_eq!(
        delta,
        CandidateDelta {
            added: vec!["p:4".into(), "m:2".into(), "d:flex".into()],
            removed: vec![],
        }
    );
    assert_eq!(index.get_all_candidates(), ["p:4", "m:2", "d:flex"]);
}

#[test]
fn cold_initialization_preserves_batch_order_deduplication_and_reference_counts() {
    let mut index = SourceIndex::new();

    let delta = index.update_sources(&[
        Source::new("first", "discarded"),
        Source::new("second", "second-only shared shared"),
        Source::new("first", "first-only shared first-only"),
    ]);

    assert_eq!(
        delta,
        CandidateDelta {
            added: vec!["first-only".into(), "shared".into(), "second-only".into()],
            removed: vec![],
        }
    );
    assert_eq!(
        index.get_all_candidates(),
        ["first-only", "shared", "second-only"]
    );

    assert_eq!(
        index.remove_source("first"),
        CandidateDelta {
            added: vec![],
            removed: vec!["first-only".into()],
        }
    );
    assert_eq!(index.get_all_candidates(), ["second-only", "shared"]);
}

#[test]
fn updating_a_source_preserves_source_order_and_reference_counts() {
    let mut index = SourceIndex::new();
    index.update_sources(&[
        Source::new("first", "p:4 shared"),
        Source::new("second", "shared d:flex"),
    ]);

    let delta = index.update_sources(&[Source::new("first", "m:2 shared")]);

    assert_eq!(
        delta,
        CandidateDelta {
            added: vec!["m:2".into()],
            removed: vec!["p:4".into()],
        }
    );
    assert_eq!(index.get_all_candidates(), ["m:2", "shared", "d:flex"]);
}

#[test]
fn removing_a_source_only_removes_candidates_without_other_references() {
    let mut index = SourceIndex::new();
    index.update_sources(&[
        Source::new("first", "p:4 shared"),
        Source::new("second", "shared d:flex"),
    ]);

    let delta = index.remove_source("first");

    assert_eq!(
        delta,
        CandidateDelta {
            added: vec![],
            removed: vec!["p:4".into()],
        }
    );
    assert_eq!(index.get_all_candidates(), ["shared", "d:flex"]);
}

#[test]
fn removing_an_unknown_source_is_a_noop() {
    let mut index = SourceIndex::new();

    assert_eq!(index.remove_source("missing"), CandidateDelta::default());
}

#[test]
fn reinserted_source_is_appended_after_current_sources() {
    let mut index = SourceIndex::new();
    index.update_sources(&[Source::new("first", "p:4"), Source::new("second", "m:2")]);
    index.remove_source("first");

    index.update_sources(&[Source::new("first", "d:flex")]);

    assert_eq!(index.get_all_candidates(), ["m:2", "d:flex"]);
}

#[test]
fn a_single_source_update_stays_local_with_ten_thousand_global_candidates() {
    let bulk = (0..10_000)
        .map(|index| format!("token:{index}"))
        .collect::<Vec<_>>()
        .join(" ");
    let mut index = SourceIndex::new();
    index.update_sources(&[
        Source::new("bulk", bulk),
        Source::new("changed", "before shared"),
        Source::new("reference", "shared"),
    ]);

    let delta = index.update_sources(&[Source::new("changed", "after shared")]);

    assert_eq!(
        delta,
        CandidateDelta {
            added: vec!["after".into()],
            removed: vec!["before".into()],
        }
    );
    assert_eq!(index.get_all_candidates().len(), 10_002);
    assert_eq!(index.get_all_candidates().last().unwrap(), "shared");
}

#[test]
fn moving_a_candidate_between_sources_in_one_batch_has_no_global_delta() {
    let mut index = SourceIndex::new();
    index.update_sources(&[
        Source::new("first", "shared first-only"),
        Source::new("second", "second-only"),
    ]);

    let delta = index.update_sources(&[
        Source::new("first", "first-only"),
        Source::new("second", "shared second-only"),
    ]);

    assert_eq!(delta, CandidateDelta::default());
    assert_eq!(
        index.get_all_candidates(),
        ["first-only", "shared", "second-only"]
    );
}

#[test]
fn the_last_update_for_a_repeated_source_id_wins_within_a_batch() {
    let mut index = SourceIndex::new();
    index.update_sources(&[Source::new("entry", "before")]);

    let delta = index.update_sources(&[
        Source::new("entry", "discarded"),
        Source::new("entry", "final final"),
    ]);

    assert_eq!(
        delta,
        CandidateDelta {
            added: vec!["final".into()],
            removed: vec!["before".into()],
        }
    );
    assert_eq!(index.get_all_candidates(), ["final"]);
}

#[test]
fn a_large_batch_keeps_complete_sources_ordered_during_parallel_extraction() {
    let padding = " ".repeat(33 * 1024);
    let sources = vec![
        Source::new("first", format!("{{p:4;\nm:2}}@hover{padding}")),
        Source::new("second", format!("discarded{padding}")),
        Source::new("third", format!("m:[a\u{00a0}b] p:4{padding}")),
        Source::new("fourth", format!(r#"content:["hello world"]{padding}"#)),
        Source::new("fifth", format!("fifth{padding}")),
        Source::new("sixth", format!("sixth{padding}")),
        Source::new("seventh", format!("seventh{padding}")),
        Source::new("eighth", format!("eighth{padding}")),
        Source::new("second", format!("final final{padding}")),
    ];
    let pool = rayon::ThreadPoolBuilder::new()
        .num_threads(2)
        .build()
        .expect("a two-thread test pool can be created");
    let mut index = SourceIndex::new();

    let delta = pool.install(|| index.update_sources(&sources));

    assert_eq!(
        delta,
        CandidateDelta {
            added: vec![
                "p:4@hover".into(),
                "m:2@hover".into(),
                "final".into(),
                "m:[a\u{00a0}b]".into(),
                "p:4".into(),
                r#"content:["hello world"]"#.into(),
                "fifth".into(),
                "sixth".into(),
                "seventh".into(),
                "eighth".into(),
            ],
            removed: vec![],
        }
    );
    assert_eq!(index.get_all_candidates(), delta.added);
}
