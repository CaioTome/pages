import { forwardRef } from 'react';
import { AssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';
import Header from 'src/components/preview/Header';
import Upgrades from 'src/components/preview/Upgrades';
import NumericalTrack from 'src/components/preview/NumericalTrack';
import TextTrack from 'src/components/preview/TextTrack';

interface AssetCardProps {
    asset: Asset;
    className?: string;
}

const AssetCard = forwardRef<HTMLElement, AssetCardProps>(({ asset, className = '' }, ref) => {
    return (
        <AssetContext.Provider value={asset}>
            <section
                className={`asset-preview ${className}`.trim()}
                ref={ref}>
                <Header />
                <Upgrades />
                <div className="asset-track">
                    {asset.numericalTrack.isChecked && <NumericalTrack number={asset.numericalTrack.maxNumber} />}
                    {asset.textTrack.isChecked && asset.textTrack.text && <TextTrack />}
                </div>
            </section>
        </AssetContext.Provider>
    );
});

AssetCard.displayName = 'AssetCard';

export default AssetCard;

