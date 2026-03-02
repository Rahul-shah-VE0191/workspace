import React,{  useState,useEffect} from 'react'
import { Grid, Dialog, DialogContent, DialogTitle,Typography} from '@material-ui/core';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import FormMultiSelect from '../atoms/FormComponents/FormMultiSelect';
import FormMenu from '../atoms/FormComponents/FormMenu';
import FormButton from '../atoms/FormComponents/FormButton.jsx'
import FormRadioDisplay from '../atoms/FormComponents/FormRadioDisplay';
import useApiFetch from '../../hooks/useApiFetch';
import FormTextField from '../atoms/FormComponents/FormTextField';

export default function CreateBatchDialog(props){
    const [selectedAction, setSelectedAction] = useState('')
    const {open,setCreateBatchDialogOpen,selectionItems,selectId,setRefresh,selectInsurer}=props
    const[batchId,setBatchId]=useState()
    const[hospitalCode,setHospitalCode]=useState('')
    const[openRadio,setOpenRadio]=useState(false)
    const[overide,setOveride]=useState(false)
    const[caseType,setCaseType] = useState()
    const claimsList=[]
    const[inputValue,setInputValue]=useState('')
    const apiFetch = useApiFetch();


useEffect(()=>{  
  setSelectedAction('')
  setOveride(false)
  const allBatches =[]
  selectionItems.map((item)=>{
    item.fk_batch_id !== null && allBatches.push(item)
  })
  open === true && selectId==='uploadsDownloads' && allBatches.length !== 0 && alert("In your selection, some claims are already associated with some other batches. so that will be removed from your selection list automatically")
},[open])
useEffect(()=>{
   selectedAction === 'Verify' ? setOpenRadio(true) : setOpenRadio(false)
  

},[selectedAction])
useEffect(()=>{
  const caseTypeList =[]
  selectionItems.map((item)=>{
   caseTypeList.push(item.caseType)
 })
 caseTypeList.length !== 0  && caseTypeList.includes(caseType) === false && alert(`There is no ${caseType} in your selected List`) 
 
 caseTypeList.length !== 0  && 
 caseTypeList.includes('PRE_AUTH') === true && 
 caseTypeList.includes('SETTLEMENT') === true && 
 alert(`Both the casetypes are there in your selected claims but only ${caseType} will move to verify process`)
},[caseType])

    const handleActionType = (items) => {
        setSelectedAction(items);
      }
      const handleItemsSelect = (items) => {
        items && items[hospitalCode] && 
        setHospitalCode({...hospitalCode,...items['hospitalCode'][0].hospital_code})
      };
      const selectedClaims =()=>{
        selectionItems.map((item)=>{
          claimsList.push(item.obj_id)
        })
        return claimsList;
       }
       const handleClose = ()=>{
        setCreateBatchDialogOpen(false)
        setRefresh(true)
       
       }
       const handleOveride = (event)=>{
        console.log(event.target.checked)
        setOveride(event.target.checked)
       }
      
      const handleSubmit =()=>{
        const claimId= selectedClaims() 
        const createData=  
        selectedAction === 'Verify' 
        ?{
          "claims": claimId,
          "batchName":batchId.toString(), 
          "downloadedClaimFlag":"true",
          "hospitalCode":  hospitalCode,
          "caseType":caseType,
          "organization":selectInsurer
        }
        :{
          "claims": claimId,
          "batchName":batchId.toString(), 
          "downloadedClaimFlag":"true",
          "organization":selectInsurer
        }
        apiFetch(`/claim/batch/create`,createData,'JSON')
        .then((response)=>{
         if( response !== 'You are not authorized to perform this action') {
          selectedAction ==='' &&  props.setRefresh(true)
              selectedAction === 'Suspend'&&
              apiFetch('/claim/batch/suspend/batch',{ method: 'PUT', data: JSON.stringify( {
                nameList:[batchId],
                downloaded:true,
                suspend:true
              }) }
              )
              .then((response)=>{
                alert("Batch created and suspended successfully")
                setRefresh(true)
      
              })
              .catch((error)=>console.error(error))

              selectedAction === 'Verify' &&
              apiFetch('/claim/batch/batchStatus?downloaded=true',
              { method: 'PUT', data: JSON.stringify(overide === false ? 
                {
                nameList:[batchId],
                status:'TO_BE_PROCESSED'
              }:{
                nameList:[batchId],
                status:'TO_BE_PROCESSED',
                override : 'OVERRIDE'
              }) }
              )
              .then((response)=>{
                alert("Batch created and verification process initiated successfully")
                setRefresh(true)
      
              })
              .catch((error)=>console.error(error))

              selectedAction === 'Discard' &&
              apiFetch(`/claim/batch/discard/batch`,
              {
                method:'PUT',
                data:JSON.stringify({
                  nameList:[batchId],
                  discard:true,
                  reason:inputValue
                } )
              })
              .then((response)=>{
                alert(`Batch created and ${response}`)
                setRefresh(true)
              })
              .catch((error)=>console.error(error))

              selectedAction === 'Archive' &&
              apiFetch('/claim/batch/archive/batch',
                { method: 'PUT', data: JSON.stringify({
                  nameList:[batchId],
                  downloaded:true,
                  archive:true
                }) }
              )
              .then((response)=>{
                alert("Batch created and archived successfully")
                setRefresh(true)
                
              })
              .catch((error)=>console.error(error))

              selectedAction === 'Upload' &&
              apiFetch('/claim/batch/reupload',{
                method:'PUT',
                data: JSON.stringify(
                  {
                    id:claimId
                  }
                  
                )
              })
              .then((response)=>{
                alert(response.Message)
                setRefresh(true)
                } )
              .catch((error)=>console.error(error))

              selectedAction === 'Upload & Verify' &&
              apiFetch('/claim/batch/reupload',{
                method:'PUT',
                data: JSON.stringify(
                  {
                    id:claimId
                  }
                )
              })
              .then((response)=> {
                apiFetch('/claim/batch/batchStatus?downloaded=true',
              { method: 'PUT', data: JSON.stringify({
                nameList:[batchId],
                status:'TO_BE_PROCESSED'
              }) }
              )
              .then((response)=>{
                alert("Uploaded and verified successfully")
                setRefresh(true)
      
              })
              .catch((error)=>console.error(error))
                
              })
              .catch((error)=>console.error(error))


              
          
            }else if(response === 'You are not authorized to perform this action'){
              alert(response)
              setRefresh(true)
            }
            })
        .catch((error)=>console.error(error))

        setCreateBatchDialogOpen(false)
       
      }

     const handleCaseTypeChange=(val)=>{
      setCaseType(val)
     }


      return(
       
        <Dialog  
        open={open} 
         >
          <div style={{width:'600px', height:'auto', padding:"20px 30px"}}>
  
          <DialogTitle>Create Batch</DialogTitle>
          <DialogContent>
            <Grid item style={{width:"390px", display:'flex', justifyContent:'space-between'}}>
              <h4>Batch Name :</h4>
              <div>
              <FormTextField 
             placeholder={'Enter batch name'}
             setInputValue={setBatchId}   // Here batch ID mean batch name
             />
              </div>
            
                
            </Grid>
          <Grid item style={{width:"280px"}}>
                  <FormMenu 
                  options={selectId!== 'uploadsFailed'?['Verify','Archive','Discard','Suspend']:['Upload','Verify','Upload & Verify']}
                  handleMenuItemClick={handleActionType}
                  selectOptionOnly={true}
                  name="Select actions for the batch"
                  />
             </Grid>
             
             {selectedAction !== '' && (
              <p><b>{selectedAction} </b>  is the selected action for this batch  </p>
             )}
             {openRadio === true && (
              <>
              
             <Grid>
               <FormRadioDisplay 
               radioButtonState={
                caseType
              }
              handleRadioButtonChange={
                handleCaseTypeChange
              }
              radioButtonId={'PRE_AUTH'}
              radioText='Pre Authorization'
               />
               <FormRadioDisplay
                radioButtonState={
                  caseType
                }
                handleRadioButtonChange={
                  handleCaseTypeChange
                }
                radioButtonId={'SETTLEMENT'}
                radioText='Settlement'
              
              />
             </Grid>
             <Grid>
             <FormControlLabel               
                 control={<Checkbox
                   checked={overide}
                   onChange={handleOveride}
                 />}
                 label="Apply override"
                 labelPlacement="end"
               />
             </Grid>
             <Grid  item >
            <Typography variant='subtitle2'>Hospital code : </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Hospital code'
                    id='hospitalCode'
                    module={'hospitals'}
                    selectionLimit={10}
                    handleSelect={handleItemsSelect}
                    displayValue='hospital_code'
                    selectedData={setHospitalCode}
                    returnValue={'ALL'}
                />
            </Grid>
              </Grid>
             </>
             )}
             {selectedAction === 'Discard' && (
             <FormTextField 
             label={'Reason for discarding batch'}
             placeholder={'Enter reason'}
             setInputValue={setInputValue}
             />
             )}
              <Grid item container direction='row' spacing={2} style={{display: 'flex', justifyContent:'flex-end', paddingRight:'10px'}}>
              <Grid item>
              <FormButton
                  buttonText='Submit'
                  type='submit'
                  handleButtonClick={handleSubmit}
              />
              </Grid>
              <Grid item>
              <FormButton
                  buttonText=' Cancel'
                  type='submit'
                  color='red !important'
                  disabled={false}
                  handleButtonClick={ handleClose}
              />
              </Grid>
          </Grid>
          </DialogContent>
          </div>
        </Dialog>
      )
}