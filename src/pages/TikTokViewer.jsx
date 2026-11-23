export default function TikTokViewer() {
  return (
    <div className="tiktok-viewer-page">
      <header className="tiktok-header">
        <h1>🎵 TikTok Trending</h1>
        <p>Los videos más virales del momento</p>
      </header>

      <main className="tiktok-main">
        <div className="tiktok-container">
          <iframe
            height="578"
            width="325"
            src="https://www.tiktok.com/player/v1/7688725862761434388?embed_from=webapp_share&music_info=1&description=1&autoplay=1&muted=1"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
            title="TikTok Video"
            allowFullScreen
            loading="lazy"
          />
        </div>
      </main>
    </div>
  );
}
