//! Native source extraction primitives for TeaCSS.

mod extractor;
mod source_index;

pub use extractor::extract_candidates;
pub use source_index::{CandidateDelta, Source, SourceIndex};
