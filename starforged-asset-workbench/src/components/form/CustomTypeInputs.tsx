import { useContext } from 'react';
import { Updater } from 'use-immer';
import { AssetContext, UpdateAssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';

function parseHueDegree(hslString: string): number {
    const match = hslString.match(/hsl\(\s*([\d.]+)/i);
    if (!match) return 0;
    return Math.min(360, Math.max(0, Math.round(Number(match[1]))));
}

export default function CustomTypeInputs() {
    const asset: Asset = useContext(AssetContext);
    const updateAsset: Updater<Asset> = useContext(UpdateAssetContext);
    const currentHue = parseHueDegree(asset.type.hue.dark);

    function convertHueIntoHSL(hueDegree: number) {
        return {
            dark: `hsl(${hueDegree}, 40%, 56%)`,
            mid: `hsl(${hueDegree}, 40%, 70%)`,
            light: `hsl(${hueDegree}, 40%, 84%)`,
        };
    }

    function handleHueChange(e: React.ChangeEvent<HTMLInputElement>) {
        const hueDegree = Number(e.target.value);
        updateAsset((draft) => {
            draft.type.hue = convertHueIntoHSL(hueDegree);
        });
    }

    return (
        <>
            <div>
                <label htmlFor="customTypeName">Nome Personalizado</label>
                <input
                    type="text"
                    name="customTypeName"
                    id="customTypeName"
                    value={asset.type.name}
                    onChange={(e) =>
                        updateAsset((draft) => {
                            draft.type.name = e.target.value;
                        })
                    }
                />
            </div>

            <div>
                <label htmlFor="customTypeHue">Cor Personalizada ({currentHue}°)</label>
                <input
                    name="customTypeHue"
                    id="customTypeHue"
                    type="range"
                    value={currentHue}
                    step={15}
                    min={0}
                    max={360}
                    onChange={handleHueChange}
                    className="hue-range"
                />
            </div>
        </>
    );
}
