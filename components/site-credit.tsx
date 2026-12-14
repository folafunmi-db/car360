import {Text} from '@/components/i18n';
import {Github} from 'lucide-react';
import SupportLink from './support-link';

export default function SiteCredit(){
 return <div className="site-shell"><aside className="site-support"><div><h2><Text value="Enjoying Car360?"/></h2><p><Text value="Support this independent project with a small tip."/><br/><Text value="Malt is a soft drink — think “buy me a coffee.”"/></p></div><SupportLink/></aside><footer className="site-credit" aria-label="Copyright and creator"><small><Text value={"© 2026 Car360."}/></small><a href="https://github.com/folafunmi-db" target="_blank" rel="noopener noreferrer"><Text value={"Made by Folafunmi"}/><Github size={14} aria-hidden="true"/></a></footer></div>;
}
