'use client';
import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight,Search,X} from 'lucide-react';
import {createPartSearch} from '@/lib/part-search.mjs';
import {partPath} from '@/lib/seo.mjs';

type DirectoryPart={id:string;title:string;category:string;function:string};
export function PartsDirectory({parts}:{parts:DirectoryPart[]}){
 const [query,setQuery]=useState('');
 const input=useRef<HTMLInputElement>(null);
 const search=useMemo(()=>createPartSearch(parts),[parts]);
 const results=useMemo(()=>search(query),[search,query]);
 const categories=useMemo(()=>[...new Set(parts.map(part=>part.category))],[parts]);
 const groups=categories.map((category,index)=>({category,index,parts:results.filter(part=>part.category===category)})).filter(group=>group.parts.length);
 return <>
  <div className="directory-search">
   <label className="search-input"><Search size={18} aria-hidden="true"/><input ref={input} type="text" inputMode="search" autoComplete="off" placeholder="Find a part by name…" aria-label="Search the parts library" aria-describedby="directory-search-help" aria-controls="directory-results" value={query} onChange={event=>setQuery(event.target.value)}/>{query?<button type="button" className="icon-btn" aria-label="Clear part search" onClick={()=>{setQuery('');input.current?.focus();}}><X size={16} aria-hidden="true"/></button>:null}</label>
   <p id="directory-search-help">Search by part name, common name or local workshop name.</p>
   <p className="directory-result-count" role="status" aria-live="polite" aria-atomic="true">{results.length} {results.length===1?'part':'parts'}{query.trim()?' found':' to explore'}</p>
  </div>
  <nav className="directory-categories" aria-label="Car part systems">{groups.map(({category,index})=><a href={`#system-${index}`} key={category}>{category}</a>)}</nav>
  <div id="directory-results">{groups.map(({category,index,parts:matches})=><section className="directory-system" id={`system-${index}`} key={category} aria-labelledby={`heading-${index}`}><h2 id={`heading-${index}`}>{category}</h2><ul>{matches.map(part=><li key={part.id}><Link href={partPath(part.id)} prefetch={false}><strong>{part.title}<ArrowUpRight size={15} aria-hidden="true"/></strong><span>{part.function}</span></Link></li>)}</ul></section>)}{!results.length?<div className="directory-empty"><h2>No parts found</h2><p>Try another name or check the spelling.</p><button type="button" onClick={()=>{setQuery('');input.current?.focus();}}>Show all parts</button></div>:null}</div>
 </>;
}
