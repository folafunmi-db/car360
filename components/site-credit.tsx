import {Text} from '@/components/i18n';
import {Github} from 'lucide-react';

export default function SiteCredit(){
 return <div className="site-shell"><footer className="site-credit" aria-label="Copyright and creator"><small><Text value={"© 2026 Car360."}/></small><a href="https://github.com/folafunmi-db" target="_blank" rel="noopener noreferrer"><Text value={"Made by Folafunmi"}/><Github size={14} aria-hidden="true"/></a></footer></div>;
}
