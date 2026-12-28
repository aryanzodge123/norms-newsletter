import { Page } from './chrome.jsx'
import { PostCard } from './BlogPage.jsx'
import { POSTS, postBySlug } from './blog-content.js'

/* One post, as its own document. scripts/prerender.mjs writes it into
 * dist/blog/<slug>.html.
 *
 * The slug is a prop, given by the post's own client entry (main-post*.jsx)
 * and by its PAGES entry in prerender.mjs. That is not a router: nothing here
 * reads the URL, so each document names the one post it renders. */
const LOOK = { pull: 't36 pul', close: 't24' }

export default function PostPage({ slug }) {
  const post = postBySlug(slug)
  if (!post) throw new Error(`PostPage: no post with slug "${slug}" in POSTS`)
  const next = POSTS.find((p) => p !== post)
  return (
    <Page>
      <section className="read7">
        <article>
          <div className="ttl">
            <h1>{post.title}</h1>
            <p className="body">{post.dek}</p>
            <p className="r2t">
              {post.author}, {post.dateLabel}, {post.minutes} minute read
            </p>
          </div>
          {post.body.map((block, i) => (
            <p key={i} className={LOOK[block.kind] ?? 'srf'}>
              {block.text}
            </p>
          ))}
        </article>
        {next && <PostCard post={next} />}
      </section>
    </Page>
  )
}
