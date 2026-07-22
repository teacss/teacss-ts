use teacss_native_core::extract_candidates;

#[test]
fn extracts_non_empty_candidates_in_source_order_without_deduplicating() {
    assert_eq!(
        extract_candidates("  p:4  m:2 p:4  "),
        ["p:4", "m:2", "p:4"]
    );
}

#[test]
fn follows_teacss_ascii_split_boundaries_and_their_optional_prefix() {
    assert_eq!(
        extract_candidates("class=\"d:flex p:4\";m:2"),
        ["class=", "d:flex", "p:4", "m:2"]
    );
    assert_eq!(extract_candidates("before: after"), ["before", "after"]);
    assert_eq!(extract_candidates("before\\ after"), ["before", "after"]);
}

#[test]
fn expands_groups_and_distributes_trailing_conditions() {
    assert_eq!(
        extract_candidates("{p:4;m:2}@hover@md"),
        ["p:4@hover@md", "m:2@hover@md"]
    );
    assert_eq!(
        extract_candidates(r#"{content:["a;b}"];m:[1px]}@hover"#),
        [r#"content:["a;b}"]@hover"#, "m:[1px]@hover"]
    );
    assert_eq!(
        extract_candidates(r#"class="{p:4;m:2}@[.parent_&]""#),
        ["class=", "p:4@[.parent_&]", "m:2@[.parent_&]"]
    );
}

#[test]
fn preserves_host_braces_while_expanding_nested_teacss_groups() {
    let candidates = extract_candidates(r#"const variants = { active:["{p:4;m:2}@hover"] };"#);

    assert!(candidates.iter().any(|candidate| candidate == "active:["));
    assert!(candidates.iter().any(|candidate| candidate == "p:4@hover"));
    assert!(candidates.iter().any(|candidate| candidate == "m:2@hover"));
}

#[test]
fn preserves_arbitrary_values_and_selectors_as_atomic_candidates() {
    assert_eq!(
        extract_candidates(r#"m:[1px] grid:[repeat(3,1fr)] content:["hello world"] [&>li]:p:4"#),
        [
            "m:[1px]",
            "grid:[repeat(3,1fr)]",
            r#"content:["hello world"]"#,
            "[&>li]:p:4",
        ]
    );
    assert_eq!(
        extract_candidates(r#"[&[data-x="y"]]:content:["a b"]"#),
        [r#"[&[data-x="y"]]:content:["a b"]"#]
    );
}

#[test]
fn exposes_class_tokens_inside_host_string_arrays() {
    let candidates = extract_candidates(
        r#"const variants = { active:["p:4", "m:2"], nested:['content:["hi"]', 'd:flex'] }"#,
    );

    assert!(candidates.iter().any(|candidate| candidate == "p:4"));
    assert!(candidates.iter().any(|candidate| candidate == "m:2"));
    assert!(
        candidates
            .iter()
            .any(|candidate| candidate == r#"content:["hi"]"#)
    );
    assert!(candidates.iter().any(|candidate| candidate == "d:flex"));
}

#[test]
fn preserves_unicode_whitespace_inside_arbitrary_values_but_not_line_separators() {
    assert_eq!(
        extract_candidates("m:[a\\ b] p:[a\u{00a0}b]"),
        ["m:[a\\ b]", "p:[a\u{00a0}b]"]
    );
    assert_eq!(
        extract_candidates("m:[a\u{2028}b] p:4"),
        ["m:[a", "b]", "p:4"]
    );
    assert_eq!(
        extract_candidates("m:[a\u{2029}b] p:4"),
        ["m:[a", "b]", "p:4"]
    );
    assert_eq!(extract_candidates("p:4\u{3000}m:2"), ["p:4", "m:2"]);
    assert_eq!(
        extract_candidates("custom\u{0085}candidate p:4"),
        ["custom\u{0085}candidate", "p:4"]
    );
}

#[test]
fn degrades_unclosed_input_without_panicking() {
    assert_eq!(extract_candidates("{p:4;m:2@hover"), ["p:4", "m:2@hover"]);
    assert_eq!(
        extract_candidates("p:[unterminated flex"),
        ["p:[unterminated", "flex"]
    );
    assert_eq!(
        extract_candidates(r#"content:["unterminated flex"#),
        ["content:[", "unterminated", "flex"]
    );
}

#[test]
fn handles_very_deep_brackets_on_the_iterative_path() {
    let depth = 256_000;
    let token = format!("m:[{}x{}]", "[".repeat(depth), "]".repeat(depth));

    assert_eq!(extract_candidates(&token), [token]);
}
