import React,{  useState,useEffect,useRef} from 'react'
import { Grid, Dialog,Typography} from '@material-ui/core';
import FormMultiSelect from '../atoms/FormComponents/FormMultiSelect';
import FormButton from '../atoms/FormComponents/FormButton.jsx'
import CloseIcon from '@mui/icons-material/Close';
import FormDateFilter from '../atoms/FormComponents/FormDateFilter';
import FormRadioDisplay from '../atoms/FormComponents/FormRadioDisplay';
import Moment from 'moment';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import MaterialTable from 'material-table';
import useApiFetch from '../../hooks/useApiFetch';
import Loading from '../atoms/CustomComponents/Loading'



export default function WorkAllocationDialog(props){
    const{open,setOpenWorkAllocation,selectionItems,setRefresh,setSelectionItems}=props
    const apiFetch = useApiFetch();
    const [selectedData, setSelectedData] = useState([]);
    const[tableData,setTableData] = useState([])
    const[totalClaims,setTotalClaims] = useState(0)
    const[total,setTotal] = useState(0)
    const [date, setDate] = useState(
        Moment(new Date()).format('YYYY-MM-DD')
      );
    const[caseEqually,setCaseEqually] = useState(true);
    const[caseBased,setCaseBased] = useState('number');
    const[loading,setLoading] = useState(false)
    const tableRef = useRef();

    const tableColumns=
    caseBased==='number'
    ?[
        {title:'Name',field:'name',editable:'never'},
        {title:'Number of Claims',field:'value',type: 'numeric'}
    ]
    :[
        {title:'Name',field:'name',editable:'never'},
        {title:'Percentage of Claims',field:'value',type: 'numeric', render:(rowData)=>(rowData && rowData.value && <p>{rowData.value } %</p>)}
    ]
    useEffect(()=>{

      let totalCounts =selectionItems.length !==0 && selectionItems[0].total_claims_count  && selectionItems[0].total_claims_count
        setTotalClaims(totalCounts)
      
    },[open])
    useEffect(()=>{
        const dataTable=[] 
        for(let x in selectedData.analysts){
          dataTable.push({name:selectedData.analysts[x],value:0})
        }
       dataTable!== undefined && setTableData(dataTable)
    
         
    },[selectedData])
  useEffect(()=>{
    let sum = tableData.length !==0 && tableData.map(item => item.value).reduce((prev, next) => prev + next);
   setTotal(sum)
  },[tableData])

    const handleDateChange = (date, field) => {
        const formattedDate = Moment(date).format('YYYY-MM-DD');
        field === 'Date' && setDate(formattedDate);
        
    };
    const handleItemsSelect = (items) => {
        setSelectedData({ ...selectedData, ...items });
      };
      const handleAssignEqually=(event)=>{
        setCaseEqually(event.target.checked)
        
      }
      const handleStringRadioButtonChange=(value)=>{
        setCaseBased(value)
      }
      const handleAssignSubmit =()=>{
        setLoading(true)
        const assignData={}
        tableData.map((item)=>{
          assignData[item.name]=item.value
        })

        caseEqually === true && (
          apiFetch('/claim/batch/assignBatches/equally',
          {
            batchId:selectionItems[0].id,
            analysts:selectedData.analysts,
            date:date
          }
          ,'JSON')
          .then((response)=>{
            alert(response)
            setOpenWorkAllocation(false)
            setRefresh(true)
          })
          .catch((error)=> console.error(error))
        )
        caseEqually !== true && (
          apiFetch('/claim/batch/assignBatches/assignSpecified',{
            batchId:selectionItems[0].id,
            data:assignData,
            percentage:caseBased === 'number' ? false:true,
            date:date
          },
          'JSON')
          .then((response)=>{
            alert(response)
            setOpenWorkAllocation(false)
            setRefresh(true)
          })
          .catch((error)=> console.error(error))
        )
        selectionItems.length !==0 
        && selectionItems[0].status_info['status'] === 'ASSIGNED' 
        &&(
          apiFetch('/claim/batch/assignDate/update',{
            method:'PUT',
            data:JSON.stringify({
              batchId:selectionItems[0].id,
              date:date
            })
          })
          .then(res => {
            alert(res)
            setOpenWorkAllocation(false)
            setRefresh(true)
          })
          .catch(err => console.log(err))
        )
        setLoading(false) 
      }
      const handleCloseDialog =()=>{
        setRefresh(true)
        setOpenWorkAllocation(false)
       
      }
    return(
        <Dialog
        open={open}
        >
          {
            loading === false 
            ?(
              <div style={{display:'flex',width:'auto',padding:'20px',width:'auto',justifyContent:'space-between'}}>
              {
               selectionItems.length !==0 &&selectionItems && selectionItems[0].status_info && selectionItems[0].status_info['status'] === 'FULLY_PROCESSED' && selectionItems && selectionItems[0].allocation_status !== 'ASSIGNED' 
                ?
                (
                <Grid style={{marginTop:'5px',marginLeft:'10px',width:'100%'}}>
                    <h2>Assign Batch</h2>
                    <div style={{display:'flex'}}>
                        <b style={{marginTop:'16px'}}>Choose Date :</b>
                        <Grid item  style={{background:'#F5F4F4', borderRadius:'10px',marginLeft:'20px'}}>
                        <FormDateFilter
                            disableFuture={false}
                            variant='standard'
                            fieldId={'Date'}
                            selectedDate={date}
                            onDateChange={handleDateChange}
                        />
                        </Grid>
                    </div>
                    <div style={{display:'flex',flexDirection:'column'}} >
                    <Grid  item >
                        <Typography variant='subtitle2'>Select Analyst : </Typography>
                        <Grid item style={{background:'#F5F4F4',  borderRadius:'10px',width:"280px"}}>
                            <FormMultiSelect 
                                placeholder='Select User'
                                id='analysts'
                                module='users' 
                                handleSelect={handleItemsSelect}
                                selectedData={setSelectedData}
                                disabled={false}
                                displayValue='STRINGARRAY'
                                returnValue={'ALL'}
                            />
                        </Grid>
                    </Grid>
                    <FormControlLabel               
                    control={
                    <Checkbox
                      checked={caseEqually}
                      onChange={handleAssignEqually}
                
                    />}
                    label="Wanna assign cases equally"
                    labelPlacement="end"
                  />
                {caseEqually === false &&(
                    <>
                    <div style={{display:'flex'}}>
                                <FormRadioDisplay
                                    radioButtonState={
                                      caseBased
                                    }
                                    handleRadioButtonChange={
                                      handleStringRadioButtonChange
                                    }
                                    radioButtonId={'number'}
                                    radioText='Number of Claims'
                                    
                                  />
                                      <FormRadioDisplay
                                        radioButtonState={
                                            caseBased
                                        }
                                        handleRadioButtonChange={
                                          handleStringRadioButtonChange
                                        }
                                        radioButtonId={'percentage'}
                                        radioText='Percentage of claims'
                                      
                                      />

                    </div>
                    <MaterialTable 
                    tableRef={tableRef}
                    columns={tableColumns}
                    data={tableData}
                    options={{
                        search:false,
                        sorting:false,
                        paging: false,
                        toolbar: false,
                        draggable:false,
                        actionsColumnIndex:2
                    }}
                    editable={{
                      onRowUpdate: (newData, oldData) =>
                      new Promise((resolve, reject) => {
                        setTimeout(() => {
                          const dataUpdate = [...tableData];
                          const index = oldData.tableData.id;
                          dataUpdate[index] = newData;
                          setTableData([...dataUpdate]);
                          resolve();
                        }, 100)
                      }),
                    }}
                    localization={{
                      header: {
                        actions: 'Edit'
                    },
                    }}
                    />
                    <div style={{display:'flex', flexDirection:'column',justifyContent:'center',alignItems:'center'}}>
                    {
                      caseBased==='number' 
                      ? (
                      <h4 
                          style ={{
                            color:
                                  caseBased==='number' && total !== totalClaims
                                  ? 'red' 
                                  :  caseBased!=='number' && total !== 100
                                  ? 'red'
                                  :'green'
                          }}
                      >
                        Total : {total} /{totalClaims}
                      </h4>
                      )
                      : (
                      <h4
                      style ={{
                        color:
                              caseBased==='number' && total !== totalClaims
                              ? 'red' 
                              :  caseBased!=='number' && total !== 100
                              ? 'red'
                              :'green'
                      }}
                      >
                        Total : {total} / 100 %
                        </h4>
                        )
                      

                    }
                    {
                      caseBased==='number' && total !== totalClaims && (
                        <p 
                        style={{color:'red'}}
                        > 
                        Make sure total claims and total allocation are in equal
                        </p>
                      )
                    }
                    {
                      caseBased!=='number' && total !== 100 && (
                        <p 
                        style={{color:'red'}}
                        > 
                        Make sure total percentage of claims and total allocation are in equal
                        </p>
                      )
                    }
                    </div>
                  
                    </>
                    

                )}  

                        <Grid item container direction='row' spacing={2} style={{display: 'flex', justifyContent:'flex-end', marginTop:'10px'}}>
                        <FormButton
                            buttonText='Assign'
                            type='submit'
                            disabled={
                              caseEqually !== true && caseBased==='number' && total !== totalClaims
                              ? true 
                              : caseEqually !== true && caseBased!=='number' && total !== 100
                              ? true
                              :false
                            }
                            handleButtonClick={handleAssignSubmit}
                        />
                        </Grid>
                    </div>
                  </Grid>
                )
                :  selectionItems.length !==0 && selectionItems &&selectionItems[0].status_info && selectionItems[0].status_info['status'] === 'FULLY_PROCESSED' && selectionItems[0].allocation_status && selectionItems && selectionItems[0].allocation_status === 'ASSIGNED' 
                ? (
                  <Grid style={{marginTop:'5px',marginLeft:'10px',width:'100%'}} >
                     <h2>ReAssign the batch date</h2>
                      <div style={{display:'flex'}}>
                          <b style={{marginTop:'16px'}}>Choose Date :</b>
                          <Grid item  style={{background:'#F5F4F4', borderRadius:'10px',marginLeft:'20px'}}>
                          <FormDateFilter
                              disableFuture={false}
                              variant='standard'
                              fieldId={'Date'}
                              selectedDate={date}
                              onDateChange={handleDateChange}
                          />
                          </Grid>
                      </div>
                      <Grid item container direction='row' spacing={2} style={{display: 'flex', justifyContent:'flex-end', marginTop:'10px'}}>
                    <FormButton
                        buttonText='Assign'
                        type='submit'
                         handleButtonClick={handleAssignSubmit}
                    />
                    </Grid>

                  </Grid>
                )
                :(
                  <Grid style={{marginTop:'5px',marginLeft:'10px',width:'100%', padding:'10px'}} >
                     <h3>This batch can't assign to analysts</h3>
                     <p>This batch has not reached the <b>FULLY_PROCESSED</b> status .</p>
                     <p>So please wait until it become <b>FULLY_PROCESSED</b> and then assign to the analyst.</p>
                  </Grid>
                )
              }
               
              <div style={{cursor:'pointer'}}><CloseIcon  onClick={handleCloseDialog}/></div> 
            </div>
            )
            :(
              <Loading />
            )
          }
           
        </Dialog>
    )
}