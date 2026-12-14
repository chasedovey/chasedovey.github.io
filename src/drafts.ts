// Drafts are left out of the site. Set SHOW_DRAFTS=1 when building locally to preview them.
const showDrafts = process.env.SHOW_DRAFTS === '1';
export const isPublished = ({ data }: { data: { draft?: boolean } }) => showDrafts || !data.draft;
