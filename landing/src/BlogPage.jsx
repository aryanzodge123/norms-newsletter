import { Page } from './chrome.jsx'
import { POSTS } from './blog-content.js'
import { Right } from './home/icons.jsx'

/* One post as a card. The whole card is the link, so there is one target. */
export const PostCard = ({ post }) => (
  <a href={`/blog/${post.slug}`} className="card pst">
    <h2 className="t36">{post.title}</h2>
    <p className="srf">{post.dek}</p>
    <p className="r2t">
      {post.dateLabel}, {post.minutes} minute read
    </p>
    <span className="go7">
      Read the post <Right />
    </span>
  </a>
)

/* /blog, the index: newest first, which POSTS is already in. A new post is a
 * new entry in blog-content.js and nothing here changes.
 *
 * A document rather than a route, for the reason /faq is one.
 * scripts/prerender.mjs writes it into dist/blog.html. */
export default function BlogPage() {
  return (
    <Page>
      <section>
        <div className="ttl">
          <h1>Notes on building Norm.</h1>
          <p className="body">
            What we are making, what we got wrong, and why the news reads the way it does. Written when there is
            something worth saying, which is not the same as often.
          </p>
        </div>
        <div className="h2c psts">
          {POSTS.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </Page>
  )
}
