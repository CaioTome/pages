export default function NumericalTrack({ number }: { number: number }) {
    const safeMax = Math.min(8, Math.max(1, Math.floor(Number(number) || 1)));

    const track: JSX.Element[] = [];
    for (let i = safeMax; i >= 0; i--) {
        track.push(
            <div
                className={`asset-track-hex ${safeMax >= 7 ? 'asset-track-hex--compact' : ''}`.trim()}
                key={i}>
                {i}
            </div>
        );
    }

    return <div className="numerical-track">{track}</div>;
}
