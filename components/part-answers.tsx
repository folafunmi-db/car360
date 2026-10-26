import {Text} from '@/components/i18n';
import type {Assembly} from '@/lib/catalog';
import {partAnswers} from '@/lib/answer-content.mjs';
export default function PartAnswers({asset}:{asset:Assembly}){
 const {answers,components,sources}=partAnswers(asset);
 return <article className="part-reference" aria-labelledby="part-reference-heading"><header><span className="eyebrow"><Text value={"PART REFERENCE"}/></span><h2 id="part-reference-heading"><Text value={asset.title}/> <Text value={" explained"}/><span className="accent">.</span></h2></header><div className="part-answer-grid">{answers.map(item=><section key={item.id} id={`answer-${item.id}`}><h3>{item.question}</h3>{item.id==='components'?<><p><Text value={"Typical construction; the interactive model may show only some of these pieces."}/></p><dl>{components.map(part=><div key={part.label}><dt><Text value={part.label}/></dt><dd><Text value={part.description}/></dd></div>)}</dl></>:<p>{item.answer}</p>}</section>)}</div>{sources.length?<section className="part-reference-sources" aria-label="Technical references"><h3><Text value={"Technical references"}/></h3><ul>{sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer"><Text value={source.title}/></a></li>)}</ul></section>:null}</article>;
}
