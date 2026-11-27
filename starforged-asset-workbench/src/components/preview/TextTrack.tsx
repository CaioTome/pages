import { useContext } from 'react';
import { AssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';

export default function TextTrack() {
    const asset: Asset = useContext(AssetContext);
    const items = asset.textTrack.text
        .split(',')
        .map((text) => text.trim())
        .filter(Boolean);

    if (items.length === 0) return null;

    return (
        <div className="text-tracks">
            {items.map((text, index) => (
                <div
                    className="text-track"
                    key={index}>
                    {text}
                </div>
            ))}
        </div>
    );
}
