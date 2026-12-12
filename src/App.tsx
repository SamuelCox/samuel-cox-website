export default function App() {
  return (
    <main className="night-scene">
      <div className="display">
        <h1>
          <span>work in</span>{' '}
          <span>progress</span>
        </h1>
      </div>
      <div className="skyline" aria-hidden="true">
        <div className="shard" />
        <div className="southwark-riverfront" />
        <div className="london-bridge">
          <div className="bridge-lamps" />
        </div>
      </div>
    </main>
  )
}
