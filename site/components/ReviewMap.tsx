export default function ReviewMap() {
  return (
    <figure className="review-map">
      <div className="review-map-step">
        <span className="review-map-label">01 · Input</span>
        <h3>One of three sources</h3>
        <ul className="review-map-sources">
          <li>
            <strong>Repository</strong>
            <span>public GitHub tree</span>
          </li>
          <li>
            <strong>Endpoint</strong>
            <span>HTTPS, no auth</span>
          </li>
          <li>
            <strong>Skill file</strong>
            <span>Markdown, local</span>
          </li>
        </ul>
      </div>

      <div className="review-map-arrow" aria-hidden="true" />

      <div className="review-map-step">
        <span className="review-map-label">02 · Static check</span>
        <h3>Rules, not execution</h3>
        <ul className="review-map-checks">
          <li>Prompt injection</li>
          <li>Hidden content</li>
          <li>Launch and permissions</li>
        </ul>
        <p className="review-map-stamp">No code run · No tool calls</p>
      </div>

      <div className="review-map-arrow" aria-hidden="true" />

      <div className="review-map-step">
        <span className="review-map-label">03 · Report</span>
        <h3>What matched, and where it stops</h3>
        <ul className="review-map-report">
          <li>Rule matches</li>
          <li>Evidence and coverage</li>
          <li>Limits of the check</li>
        </ul>
      </div>

      <figcaption>
        A review reads declarations only. It never runs repository code or calls
        a tool.
      </figcaption>
    </figure>
  );
}
