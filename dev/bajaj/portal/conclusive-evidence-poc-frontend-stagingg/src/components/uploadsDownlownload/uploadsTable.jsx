import React,{useState, useEffect,useRef,useContext,} from 'react'
import { useHistory,} from 'react-router-dom';
import MaterialTable from 'material-table';
import { 
  CircularProgress, Grid, IconButton,
} from '@material-ui/core';
import { fade } from '@material-ui/core/styles/colorManipulator';
import useApiFetch from '../../hooks/useApiFetch';
import {
  CacheDispatchContext,
  CacheStateContext,
} from '../../context/cache-context';
import Image from '../../icon.png'
import InfoIcon from '@mui/icons-material/Info';
import { ThemeProvider } from '@material-ui/core/styles';
import { colorTheme } from '../atoms/style'
import { SmallLightTooltip } from '../atoms/CustomComponents/ToolTipLight';
import { FiRefreshCcw } from "react-icons/fi";


export default function UploadsTable(props) {
  const apiFetch = useApiFetch();
    const history = useHistory(); 
 const {selectId,selectInsurer,refresh,setRefresh} =props
    const [loading, setLoading] = useState(true);
    const [pageSize, setPageSize] = useState(25);
    const [newModule, setNewModule] = React.useState('');
    const[tableData,setTableData] = useState([])
    const[redirect, setRedirect] = useState('')
    const[redirectId,setRedirectId]=useState('')
    const {
        searchQuery = null,
    } = useContext(CacheStateContext);

    const tableRef = useRef();

    useEffect(()=>{
      redirectId !== ''&&(
        apiFetch('/redirectOther',
        {
          batchId:redirectId,
          adjType: redirect
        },'JSON'
        )
        .then((response)=>{
          setTableData(response)
          setRedirectId('')
         
        })
        .catch((error)=> alert(error))
        )
      },[redirectId]
      )
 
   let tablesColumns={
    uploadsDownloads :[
    {
      title:"Intimation Number"
    ,field:"intimation_number",
    
  },
    {
    title:"Claim ID",
    field:"id",
    headerStyle:{
      marginLeft:'15px'
    },
    render: (rowData) =>
          rowData &&
          rowData.id &&
          <p style={{marginLeft:'15px'}}>{rowData.id}</p>
          
  },
  {
    title:"Insurer Illness Name",
    field:"insurer_illness_name",
    render: (rowData) =>
          rowData &&
          rowData.insurer_illness_name &&
          rowData.insurer_illness_name.split(' ').join(' ')
  }, 
    {
    title:"Insurer Procedure Name",
    field:"insurer_procedure_name",
    render: (rowData) =>
          rowData &&
          rowData.insurer_procedure_name &&
          rowData.insurer_procedure_name.split(' ').join(' ')
  }, 
    {
      title:"vNeuron Procedure Names",
     field:"vneuron_procedure_names",
     render: (rowData) =>
          rowData &&
          rowData.vneuron_procedure_names &&
          rowData.vneuron_procedure_names.join(', '),
  },
    {title:"vNeuron Case Type",field:"caseType"},
    {
      title:"Insurer Claim Status"
    ,field:"insurer_claim_status",
    render: (rowData) =>
          rowData &&
          rowData.insurer_claim_status &&
          rowData.insurer_claim_status.split('_').join(' ')
  },
    {title:'vNeuron Claim Status',field:"vneuron_claim_status"},
    {title:"Portal Date",field:"createdOn",
    render:(rowData)=>( 
      rowData && 
      rowData.createdOn && 
      <p>{rowData.createdOn.slice(0,10).split("-").reverse().join("-")}</p> 
      )
  },
  {title:"vNeuron Arrival Date",field:"vneuron_arrival_date",
  render:(rowData)=>( 
    rowData && 
    rowData.vneuron_arrival_date && 
    <p>{rowData.vneuron_arrival_date.slice(0,10).split("-").reverse().join("-")}</p> 
    )
},
    
  {title:"SCTID CODE (SNOMED Code)",field:"vneuron_snomed_codes"},
  {
    title: "Preview",
    field: "imageUrl",
  
    render: (rowData) => <img 
    src={Image} 
    alt='preview-Icon'
    style={{ width: 20, borderRadius: "10%" }} 
    onClick={()=> {
      props.setPreviewUrls(rowData.insurer_documents)
      props.setPreview(true)
    }}
    />
},
    ],
    batchSummary:[
      {title: "Batch Name",field: "batchName",},
      {title: "Claim Count",field: "total_claims_count",},
      {title: "Submitted by",field: "createdBy",},
      {title: "Submitted On",field: "createdAt",
       render:(rowData)=>( rowData && rowData.createdAt && <p>{rowData.createdAt.slice(0,10).split("-").reverse().join("-")}</p> ) 
    },
      {title: "Batch Status",field: "status_info[status]"},
      {title: "Allocation Status",field: "allocation_status"},

    ],
    downloadsFailed :[
      {title:"Intimation Number",field:"intimation_number"},
      {
        title:"Claim ID",
        field:"id",
        render: (rowData) =>
              rowData &&
              rowData.id &&
              <p style={{marginLeft:'25px'}}>{rowData.id}</p>
      },  
      {title:"Insurer Procedure Name",field:"insurer_procedure_name"}, 
      {
        title:"Insurer Claim Status"
        ,field:"insurer_claim_status",
          render: (rowData) =>
              rowData &&
              rowData.insurer_claim_status &&
              rowData.insurer_claim_status.split('_').join(' ')
    },
      {
        title:"vNeuron Procedure Names",
       field:"vneuron_procedure_names",
       render: (rowData) =>
            rowData &&
            rowData.vneuron_procedure_names &&
            rowData.vneuron_procedure_names.join(', '),
    },
      {title:'vNeuron Case Type',field:"caseType"},
      {title:"SCTID CODE (SNOMED Code)",field:"vneuron_snomed_codes"},
      {title:"Date",field:"date",
      render:(rowData)=>( rowData && rowData.createdOn && <p>{rowData.createdOn.slice(0,10).split("-").reverse().join("-")}</p> )
    },
      {title: "Error Code",
      feild: "errorCode",
      render:(rowData)=>(
        rowData && rowData.error_code  &&
        <div style={{display:"flex",width:'auto',}}>
          <p>{rowData.error_code }</p>
           <div style={{marginLeft:'10px',marginTop:'3px',paddingTop:'8px'}} 
           onClick={()=>{
            props.setErrorMessage(rowData.error_message ) 
           props.setErrorDialog(true)
            }}
            >
              <InfoIcon/> 
            </div>
        </div>  ) 
    }
    ],
    uploadsFailed: [
      {title:"Intimation Number",field:"intimation_number"},
      {
        title:"Claim ID",
        field:"id",
        render: (rowData) =>
              rowData &&
              rowData.id &&
              <p style={{marginLeft:'25px'}}>{rowData.id}</p>
      },  
      {title:"Insurer Procedure Name",field:"vneuron_procedure_names"},
      {title:"Insurer Claim Status",field:"insurer_claim_status"},
      {
        title:"vNeuron Procedure Names",
       field:"vneuron_procedure_names",
       render: (rowData) =>
            rowData &&
            rowData.vneuron_procedure_names &&
            rowData.vneuron_procedure_names.join(', '),
    },
      {
        title:'vNeuron Claim Status',
        field:"vneuron_claim_status",
        render: (rowData) =>
        rowData &&
        rowData.vneuron_claim_status &&
        rowData.vneuron_claim_status.split('_').join(' ')
      },
      {title:'vNeuron Case Type',field:"caseType"},
      {title:"SCTID CODE (SNOMED Code)",field:"vneuron_snomed_codes"},
      {title:"Date",field:"date",
    render:(rowData)=>( rowData && rowData.createdOn && <p>{rowData.createdOn.slice(0,10).split("-").reverse().join("-")}</p> )
  },
      {title: "Error Code",
      feild: "errorCode",
      render:(rowData)=>(
      rowData && rowData.error_code  &&
      <div style={{display:"flex",width:'auto',}}>
        <p>{rowData.error_code }</p>
         <div style={{marginLeft:'10px',marginTop:'3px',paddingTop:'8px'}} 
         onClick={()=>{
          props.setErrorMessage(rowData.error_message ) 
         props.setErrorDialog(true)
          }}
          >
            <InfoIcon/> 
          </div>
      </div>  )  
    }
    ]
   }
   
   let columns = tablesColumns[selectId]


  useEffect(()=>{
    setLoading(true)
    props.setSelectionItems([])
 refresh === true && tableRef && tableRef.current && tableRef.current.onQueryChange(); 
 setRefresh(false)
  },[refresh])

  
useEffect(() => {
  setLoading(true);
  tableRef && tableRef.current && tableRef.current.onQueryChange(); 
  
   
},
[selectId,searchQuery,selectInsurer,tableData]
) 


const paginationData = (data,query) => {
  const tableCount = data && data.length > 0 && data[0] && redirectId === ''
      ? data[0].total_count
      : redirectId !== ''
      ? data.length
      : 0;
    
  const page =
      data && data.length > 0 && data[0] && redirectId === ''
      ? data[0].page_number
      :0
     
  return {
    data:  data,
    page:page === 0 ? 0 : page -1,
    pageSize: pageSize,
    totalCount: tableCount,
  };
};

const getRemoteData = async(query) =>{
setPageSize(query.pageSize)
newModule.length < 0 ||
(newModule !== selectId && setNewModule(selectId));

let url = 
      selectId === 'uploadsDownloads' 
      ? `/claims?downloaded=true&org=${props.selectInsurer}&limit=${query.pageSize}&page_number=${query.page + 1}`
      : selectId === 'batchSummary'
      ? `/claim/batch?downloaded=true&org=${props.selectInsurer}&limit=${query.pageSize}&page_number=${query.page + 1}`
      : `/claims?downloaded=true&status=${selectId === 'downloadsFailed' ?'DOWNLOAD_FAILED':'UPLOAD_FAILED,VERIFICATION_FAILED'}&org=${props.selectInsurer}&limit=${query.pageSize}&page_number=${query.page + 1}`
let response = 
      searchQuery !== null 
      ?selectId !== 'batchSummary' 
      ?await apiFetch(
        `/claim/batch/${selectId === 'uploadsDownloads' ? 'uploads' :selectId==='downloadsFailed' ? 'downloadFailed' :'uploadFailed'}/search?limit=${query.pageSize}&page_number=${query.page + 1}`,
        searchQuery,
        'JSON'
      )
      : await apiFetch(
        `/claim/batch/search?limit=${query.pageSize}&page_number=${query.page + 1}&downloaded=true&org=${props.selectInsurer}`,
        searchQuery,
        'JSON'
      )
      : redirectId === ''&& await apiFetch(url).catch((error) => {
        //alert(error)
         return [];
      })

     let data=  redirectId !== ''  ?  tableData : response 
    

!query.filters.length > 0  && setLoading(false);
return paginationData(data,query)
}

const refreshContent = ()=>{
 
  apiFetch('/claim/batch/refreshDownloads')
  .then((data)=> {
    console.log(data)
    alert('Page got refreshed successfully')
    setRefresh(true)
  })
  .catch((error)=>console.log(error))
  
}


  return (
    <ThemeProvider theme={colorTheme}>
    <MaterialTable 
    tableRef={tableRef}
    title= ''
     isLoading={loading ? loading : false}
     columns={columns}
     data={(query) => 
        getRemoteData(query) 
      
    }
     detailPanel=
     {  selectId=== 'batchSummary' ?
        rowData =>  {
         return(
           <div
           style={{
             display: 'flex',
             justifyContent:'space-around',
             alignItems: 'center',
             padding: '10px',
             borderBottom: '1px solid #e9e9e9',
             marginBottom: '20px',
             
           }}
           >
             <p 
             onClick={()=>history.push(`/claims?batchId=${rowData.id}&adjType=ACCEPTED&org=${selectInsurer}&batchName=${rowData.batchName}`)} 
             style={{color:'green', cursor:'pointer'}} 
             >
              Accepted : {rowData.processing['accepted']}
             </p>
             <p 
             onClick={()=>history.push(`/claims?batchId=${rowData.id}&adjType=REJECTED&org=${selectInsurer}&batchName=${rowData.batchName}`)}
             style={{color: 'red', cursor:'pointer'}}
             >
              Rejected : {rowData.processing['rejected']}
            </p>
             <p
             onClick={()=>history.push(`/claims?batchId=${rowData.id}&adjType=QUERY&org=${selectInsurer}&batchName=${rowData.batchName}`)}
              style={{color: 'gray', cursor:'pointer'}}
             >
              Query : {rowData.processing['query']}
            </p>
             <p 
             onClick={()=>{
             
              setRedirectId(rowData.id)
              setRedirect('IN_PROCESSING')
              props.setChoosen('Uploads/Downloads') 
             // setShow('onlyShow')
              
             }}
             style={{color: 'blue', cursor:'pointer'}}
             >
              In Progress/To be Verified : {Number(rowData.processing['toBeVerified']) +Number(rowData.processing['inProgress']) }
            </p>
             <p 
             onClick={()=>{
              
              setRedirectId(rowData.id)
              setRedirect('VERIFICATION_FAILED')
              props.setChoosen('Uploads/Verification failed')
              //setShow('onlyShow')
             
             }}
             style={{color:'red', cursor:'pointer'}}
             >
              Failed : {rowData.processing['verificationFailed']}
            </p>
           </div>
         )
           }
       : null    
     }
     options={{
       selection: true,
       selectionProps:rowData=>({
       disabled: selectId !== 'downloadsFailed'&& selectId!=='uploadsFailed'&& rowData && rowData.fk_batch_id && rowData.fk_batch_id !== null ? true : false,
        color: 'primary'
       }),
       search:false,
       sorting:false,
       paging: true,
       pageSize: pageSize || 75,
       pageSizeOptions: [25,50, 75,100, 150,200, 250,300],
       emptyRowsWhenPaging: false,
       draggable:false,
       paginationPosition: 'both',
       headerStyle: {
        position: "sticky",
        top: "0"
      },
      maxBodyHeight: "450px",
       
       cellStyle:()=>{
        return{
          maxWidth:'180px',
          // height:'auto',
        }
       },
       rowStyle: (rowData, index) => {
         return {
           padding: '3px',
           cursor: 'pointer',
           backgroundColor: `${Number(index) % 2 === 0 ? '#f2f2f2' : '#fff'}`,
          //  overflowWrap: 'break-word',
         };
       },
       
     }}
     
     onSelectionChange={(items)=>{
      props.setSelectionItems(items)
    }}
     localization={{
       toolbar: {
         emptyDataSourceMessage: `No Data Found in ${selectId}`,
         nRowsSelected : selectId !== 'batchSummary' ? '{0} claim(s) selected': '{0} batch(s) selected'
       },
     }}
     components={  
       {
         OverlayLoading: (props) => {
           return (
             <div
               style={{
                 display: 'table',
                 width: '100%',
                 height: '100%',
                 backgroundColor: fade(
                   props.theme.palette.background.paper,
                   0.7
                 ),
               }}
             >
               <div
                 style={{
                   display: 'table-cell',
                   width: '100px',
                   height: '100%',
                   paddingTop: 300,
                   verticalAlign: 'top',
                   textAlign: 'center',
                 }}
               >
                 <CircularProgress />
               </div>
             </div>
           );
         },
         Toolbar:() => {
          return(
            <Grid item>
              {
                selectId === 'uploadsDownloads'  && (
                           <SmallLightTooltip
                              title={`Refresh the page`}
                              placement='bottom'
                            >
                              <IconButton
                                size='medium'
                                onClick={refreshContent}
                                style={{ color: '#002884' }}
                              >
                                <FiRefreshCcw />
                              </IconButton>
                            </SmallLightTooltip>

                )
              }                     
                          </Grid>
          )
         }
        
       }  
       
     }
    
   /> 
   </ThemeProvider>
   
     
  )
}


