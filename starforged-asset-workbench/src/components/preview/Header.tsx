import { useContext } from 'react';
import { AssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';
import Icon from './Icon';
import AdditionalField from './AditionnalField';

export default function Header() {
    const asset: Asset = useContext(AssetContext);
    const activeFields = asset.additionalFields.filter((field) => field.isChecked);

    return (
        <header className={activeFields.length > 0 ? 'has-additional-fields' : undefined}>
            <div className="title-container">
                <span
                    className="asset-type"
                    style={{ color: asset.type.hue.dark }}>
                    {asset.type.name}
                </span>
                <span className="asset-title">{asset.title || 'Título'}</span>
                {asset.description && (
                    <span className="asset-description">{asset.description}</span>
                )}
            </div>

            {activeFields.length > 0 && (
                <div className="asset-additional-fields">
                    {activeFields.map((field) => (
                        <AdditionalField
                            id={field.id}
                            key={field.id}
                            text={field.text}
                        />
                    ))}
                </div>
            )}

            <Icon />
        </header>
    );
}
