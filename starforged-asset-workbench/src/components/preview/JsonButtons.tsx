import { useContext } from 'react';
import { Updater } from 'use-immer';
import Ajv from 'ajv/dist/jtd';
import { AssetContext, UpdateAssetContext } from 'src/services/AssetContext.js';
import { assetSchema } from 'src/types/AssetSchema';
import Asset from 'src/types/Asset';

export default function JsonButtons() {
    const updateAsset: Updater<Asset> = useContext(UpdateAssetContext);
    const asset: Asset = useContext(AssetContext);

    function exportJSON() {
        const blob = new Blob([JSON.stringify(asset, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const fileName = asset.title.trim() === '' ? 'starforged-ativo-personalizado' : asset.title.trim();
        link.download = `${fileName}.json`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
    }

    function isJSONValid(json: JSON) {
        const ajv = new Ajv();
        const validate = ajv.compile(assetSchema);
        const valid = validate(json);
        return valid;
    }

    function loadJSON() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/JSON';
        input.onchange = (e: any) => {
            const file = e.target.files[0];

            if (file) {
                const reader = new FileReader();
                reader.readAsText(file);

                reader.onload = (e) => {
                    try {
                        const loadedAssetRaw = e.target.result as string;
                        const loadedAsset = JSON.parse(loadedAssetRaw);

                        if (isJSONValid(loadedAsset)) {
                            updateAsset(loadedAsset);
                        } else {
                            alert('JSON inválido. Tem certeza de que foi exportado daqui?');
                        }
                    } catch {
                        alert('Não foi possível ler o arquivo JSON.');
                    }
                };
            }
        };
        input.click();
    }

    return (
        <div className="json-buttons">
            <button
                type="button"
                className="btn btn--primary"
                onClick={exportJSON}>
                Exportar JSON
            </button>
            <button
                type="button"
                className="btn btn--secondary"
                onClick={loadJSON}>
                Carregar JSON
            </button>
        </div>
    );
}
