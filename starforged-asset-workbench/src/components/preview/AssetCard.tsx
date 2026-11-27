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
    onOverflowChange?: (overflowing: boolean) => void;
}

const AssetCard = forwardRef<HTMLElement, AssetCardProps>(
    ({ asset, className = '', onOverflowChange }, ref) => {
        return (
            <AssetContext.Provider value={asset}>
                <section
                    className={`asset-preview ${className}`.trim()}
                    ref={ref}>
                    <Header />
                    <Upgrades onOverflowChange={onOverflowChange} />
                    <div className="asset-track">
                        {asset.numericalTrack.isChecked && (
                            <NumericalTrack number={asset.numericalTrack.maxNumber} />
                        )}
                        {asset.textTrack.isChecked && <TextTrack />}
                    </div>
                </section>
            </AssetContext.Provider>
        );
    }
);

AssetCard.displayName = 'AssetCard';

export default AssetCard;
