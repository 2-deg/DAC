import { lazy } from 'react'
import { RichMarkdown } from '../components/RichMarkdown'
import { NormalizationField } from '../lesson-visuals/NormalizationField'
import type { LessonRecord } from './LessonStudioPage'
import SignalLesson, { SceneDisclosure, type ReaderDesign } from './SignalLesson'
import '../learning/c17-learning.css'

const SchemaExplorer = lazy(()=>import('../learning/C17Schema').then(module=>({default:module.RelationshipExplorer})))
const SqlTrace = lazy(()=>import('../learning/C17Schema').then(module=>({default:module.SqlExecutionTrace})))
const WorkplaceScene = lazy(()=>import('../learning/C17ConceptScenes').then(module=>({default:module.WorkplaceScene})))
const NormalFormsField = lazy(()=>import('../learning/C17ConceptScenes').then(module=>({default:module.NormalFormsField})))
const GrainAndSnapshot = lazy(()=>import('../learning/C17ConceptScenes').then(module=>({default:module.GrainAndSnapshot})))

const design: ReaderDesign = {
  deck:'Model the relationship, not the repetition.',
  guide:<>Dev Sharma, Senior Data Engineer. Writing grain-safe SQL joins, CTEs and window functions on <code>bazaarpulse.db</code>.</>,
  labLabel:'SQL lab', labPath:'/studios?tab=sql',
  exhibitId:'normalization-lab', exhibitLabel:'Normalization exhibit', exhibit:<NormalizationField/>,
  sectionLabels:['Learning outcomes','The update anomaly','Give each fact a home','Keys & normal forms','Worked example','When to normalize','Common mistakes','Analogy & its limits','Relationship explorer','Practice & solutions','Revision & references'],
  replaceBody:(i,prose)=>i===8 ? <><SceneDisclosure label="Explore the actual database tables"><SchemaExplorer/></SceneDisclosure><SceneDisclosure label="Original authored ER diagram and description"><RichMarkdown content={prose}/></SceneDisclosure></> : undefined,
  afterSection:i=>i===1 ? <SceneDisclosure label="Open the illustrated BazaarPulse case"><WorkplaceScene/></SceneDisclosure>
    : i===3 ? <SceneDisclosure label="Transform a table through 1NF, 2NF and 3NF"><NormalFormsField/></SceneDisclosure>
    : i===5 ? <SceneDisclosure label="Compare workloads and test a price change"><GrainAndSnapshot/></SceneDisclosure>
    : i===8 ? <SceneDisclosure label="Trace SQL execution through real rows"><SqlTrace/></SceneDisclosure> : null,
  art:<svg className="reader-hero-art" viewBox="0 0 450 245" aria-hidden="true" fill="none"><defs><pattern id="reader-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#8498e6" opacity=".5"/></pattern><linearGradient id="reader-grid" x1="0" x2="1"><stop stopColor="#879dff" stopOpacity=".2"/><stop offset="1" stopColor="#b7c7ff"/></linearGradient></defs><rect x="14" y="5" width="425" height="235" fill="url(#reader-dots)"/><g transform="translate(20 10) skewY(-9)"><rect x="43" y="52" width="132" height="108" rx="10" fill="#171f43" stroke="url(#reader-grid)"/><rect x="230" y="53" width="156" height="127" rx="10" fill="#1e2b58" stroke="url(#reader-grid)"/><path d="M43 85h132m-113 24h90m-90 20h90m78-45h156m-137 25h113m-113 22h113m-113 21h113M175 108h26v22h29" stroke="#8099f3"/><circle cx="175" cy="108" r="4" fill="#c9d3ff"/><circle cx="230" cy="130" r="4" fill="#c9d3ff"/><path d="M43 69h132m55 0h156" stroke="#aebfff" strokeOpacity=".4"/><text x="62" y="76" fill="#e1e7ff">CUSTOMERS</text><text x="248" y="76" fill="#e1e7ff">ORDERS</text></g></svg>,
}

export default function C17Reader({lesson}:{lesson:LessonRecord}) {return <SignalLesson lesson={lesson} design={design}/>}
