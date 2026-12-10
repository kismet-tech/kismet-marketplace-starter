import { notFound } from "next/navigation";
import { listHomes } from "../../../../server/homes";
import { readReviews } from "../../../../server/reviews";
import { brand } from "../../../../src/site";

export default async function Reviews({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params;
  const home = (await listHomes()).find(item => item.slug === slug);
  if (!home) notFound();
  const reviews = await readReviews(slug).catch(() => undefined);
  return <main style={{maxWidth: 720, margin: "auto", padding: "48px 24px", fontFamily: "system-ui"}}>
    <a href={"/stays/" + encodeURIComponent(slug)}>← {home.name}</a>
    <h1>Guest reviews</h1>
    {reviews?.data.length ? reviews.data.map(review => <article key={review.id} style={{borderTop: "1px solid #ddd", paddingBlock: 16}}>
      <strong>{review.reviewerDisplayName || "Guest"}</strong>
      <p>{review.reviewText}</p>
    </article>) : <p>{reviews ? "No reviews have been published for this home." : "Guest reviews are currently unavailable."}</p>}
    <a href="/">{brand}</a>
  </main>;
}
