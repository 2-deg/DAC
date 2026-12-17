import { lazy } from 'react'
import type { LessonRecord } from './LessonStudioPage'
import SignalLesson, { SceneDisclosure, type ReaderDesign } from './SignalLesson'
import { MeasurementLens } from '../learning/C01Scales'

const Inspector = lazy(()=>import('../components/LessonBlocks').then(m=>({default:m.L01ScalesInspector})))
const Tree = lazy(()=>import('../components/VisualConceptExplorers').then(m=>({default:m.MeasurementScaleDecisionTree})))
const Temperature = lazy(()=>import('../learning/C01Examples').then(m=>({default:m.TemperatureLens})))
const Distribution = lazy(()=>import('../learning/C01Examples').then(m=>({default:m.DistributionLens})))
const Representation = lazy(()=>import('../learning/C01Examples').then(m=>({default:m.RepresentationLens})))

const design:ReaderDesign = {
  deck:'Read the measurement before you run the math.',
  guide:<>Mira Nair, Junior Analyst. Examine what a field actually measures before using it in a business metric.</>,
  labLabel:'Math lab', labPath:'/studios?tab=math-stats',
  exhibitId:'measurement-lens', exhibitLabel:'Measurement instrument', exhibit:<MeasurementLens/>,
  sectionLabels:['Learning outcomes','Mira’s first export','Read the meaning of a number','The four measurement scales','Temperature worked example','Types in production','Common mistakes','Analogy & its limits','Classify a raw variable','Practice & solutions','Revision & references'],
  afterSection:i=>i===1?<SceneDisclosure label="Open Mira’s original column inspector"><Inspector/></SceneDisclosure>
    : i===3?<SceneDisclosure label="Compare representations of the same order"><Representation/></SceneDisclosure>
    : i===4?<SceneDisclosure label="Switch temperature units and compare ratios"><Temperature/></SceneDisclosure>
    : i===6?<SceneDisclosure label="Compare distributions with the same mean"><Distribution/></SceneDisclosure>
    : i===8?<SceneDisclosure label="Try the original measurement decision tree"><Tree/></SceneDisclosure>:null,
  art:<svg className="reader-hero-art" viewBox="0 0 450 245" aria-hidden="true" fill="none"><circle cx="227" cy="123" r="88" stroke="#687fda" strokeDasharray="2 6"/><circle cx="227" cy="123" r="64" fill="#26346c" stroke="#91a7ef"/><path d="M71 123h312M227 20v205" stroke="#677dcb" strokeOpacity=".7"/><path d="M87 151h51l34-38 29 24 31-51 25 23 29-21 31 44h53" stroke="#c4cfff" strokeWidth="2"/><circle cx="232" cy="86" r="5" fill="#ffce87"/><path d="M71 159v13m64-13v13m64-13v13m64-13v13m64-13v13m64-13v13" stroke="#8398e3"/></svg>,
}

export default function C01Reader({lesson}:{lesson:LessonRecord}) {return <SignalLesson lesson={lesson} design={design}/>}
