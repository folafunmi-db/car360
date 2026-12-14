import {Text} from '@/components/i18n';

export default function SupportLink(){
 return <a className="support-link" href="https://buymeamalt.com/@folafunmi" target="_blank" rel="noopener noreferrer">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 4h10l-1 16H8L7 4Z"/><path d="M7.4 9h9.2M10 13v3m4-3v3M14 4l2-3h3"/></svg>
  <span><Text value="Buy me a malt"/></span>
  <span className="support-new-tab"><Text value="(opens in a new tab)"/></span>
 </a>;
}
