interface NavProps {
    tab: string;
    setTab: (tab: string) => void;
}

export default function Nav({ tab, setTab }: NavProps) {
    return (
        <nav>
            <ul role="tablist">
                <li className={tab === 'interface' ? 'active' : undefined}>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'interface'}
                        onClick={() => setTab('interface')}>
                        Interface
                    </button>
                </li>

                <li className={tab === 'upgrades' ? 'active' : undefined}>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'upgrades'}
                        onClick={() => setTab('upgrades')}>
                        Habilidades
                    </button>
                </li>
            </ul>
        </nav>
    );
}
