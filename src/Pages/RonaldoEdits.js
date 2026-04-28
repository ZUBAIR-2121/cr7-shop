import "./RonaldoEdits.css";

function RonaldoEdits() {
  return (
    <div className="ronaldo-page">
      <h1>Cristiano Ronaldo Edits ⚽</h1>

      <div className="video-grid">
        <video controls>
          <source src="/videos/ronaldo1.mp4" type="video/mp4" />
        </video>

        <video controls>
          <source src="/videos/ronaldo2.mp4" type="video/mp4" />
        </video>

        <video controls>
          <source src="/videos/ronaldo3.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}

export default RonaldoEdits;
