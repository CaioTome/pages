import { useContext } from 'react';
import { Updater } from 'use-immer';
import { AssetContext, UpdateAssetContext } from 'src/services/AssetContext.js';
import Asset, { TypesIndexes } from 'src/types/Asset';
import { assetTypesMap } from 'src/assets/data/typesData';
import CustomTypeInputs from './CustomTypeInputs';

export default function TypeInputs() {
    const asset: Asset = useContext(AssetContext);
    const updateAsset: Updater<Asset> = useContext(UpdateAssetContext);
    const isTypeCustom = asset.type.id === TypesIndexes.CUSTOM;

    const getOptions = () => {
        const options = [];
        for (const key of assetTypesMap.keys()) {
            options.push(
                <option
                    value={key}
                    key={key}>
                    {assetTypesMap.get(key).name}
                </option>
            );
        }
        return options;
    };

    function handleTypeChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const optionId = Number(e.target.value);
        updateAsset((draft) => {
            draft.type = {
                id: optionId,
                name: assetTypesMap.get(optionId).name,
                hue: assetTypesMap.get(optionId).hue,
            };
        });
    }

    return (
        <div className="fieldgroup">
            <div>
                <label htmlFor="assetType">Tipo (Módulo, Caminho...)</label>
                <select
                    name="assetType"
                    id="assetType"
                    value={asset.type.id}
                    onChange={(e) => handleTypeChange(e)}>
                    {getOptions()}
                </select>
            </div>

            {isTypeCustom && <CustomTypeInputs />}
        </div>
    );
}
