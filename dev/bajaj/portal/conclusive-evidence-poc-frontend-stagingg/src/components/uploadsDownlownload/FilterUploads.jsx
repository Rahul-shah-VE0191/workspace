import React,{ Fragment, useState, useEffect,useContext } from 'react'
import { Typography, Grid,  IconButton } from '@material-ui/core';
import FormDateFilter from '../atoms/FormComponents/FormDateFilter';
import FormMultiSelect from '../atoms/FormComponents/FormMultiSelect';
import AddIcon from '@material-ui/icons/Add';
import RemoveIcon from '@material-ui/icons/Remove';
import FormButton from '../atoms/FormComponents/FormButton';
import Moment from 'moment';
import {CacheDispatchContext} from '../../context/cache-context'

export default function FilterUploads() {
    const [showFilter, setShowFilter] = useState(false);
    const cacheDispatch = useContext(CacheDispatchContext);
    const [error, setError] = React.useState(false);
    const [fromDate, setFromDate] = useState(
        Moment(new Date()).format('YYYY-MM-DD')
      );
    const [toDate, setToDate] = useState(Moment(new Date()).format('YYYY-MM-DD'));
    const [selectedData, setSelectedData] = useState([]);
    const [resetFilter, setResetFilter] = useState(false);
    
    const caseTypeData = [
      { id: 'PRE_AUTH', displayText: 'Pre Authorization' },
      { id: 'SETTLEMENT', displayText: 'Settlement' },
    ];
const ClaimStatus =[
  {id:'DOWNLOADED', displayText: 'DOWNLOADED'},
  {id:'UPLOADED', displayText: 'UPLOADED'},
  {id:'OCRED', displayText: 'OCRED'},
  
]

    
      useEffect(() => {
        const currentDate = Moment(new Date()).format('YYYY-MM-DD');
        const dateDifference = Moment(toDate).diff(Moment(fromDate), 'days');
        if (dateDifference <= 90 && dateDifference >= 0) {
          setError(false);
        } else {
          setError(true);
        }
      }, [fromDate, toDate]);

    const handleDateChange = (date, field) => {
        const formattedDate = Moment(date).format('YYYY-MM-DD');
        field === 'fromDate' && setFromDate(formattedDate);
        field === 'toDate' && setToDate(formattedDate);
    };
    const handleItemsSelect = (items) => {
      setSelectedData({ ...selectedData, ...items });
    };
    const handleResetFilter = () => {
      setResetFilter(true);
      setFromDate(new Date());
      setToDate(new Date());
      setError(false);
      setSelectedData([]);
      cacheDispatch({ type: 'SET_SEARCH_QUERY', payload: null });
      
    };
    const filterSelectedData =()=>{
      let res = {};
      Object.entries(selectedData).map((data)=>{
        if (data[1].length > 0) {
          res={
            ...res,
            ...{
              [`${data[0]}`]:
              data[0]==='vneuronProcedureCode'
              ? data[1].map((object) =>
                   object.procedure_code
                )
              :data[1]
            }
          }
        }
      })
      return res;
    }
    const handleSubmitData=()=>{
      const selectedFilteredData = filterSelectedData();
      const dateData = {
        startDate: Moment(fromDate).format('YYYY-MM-DD'),
        endDate: Moment(toDate).format('YYYY-MM-DD'),
      };
      return { ...selectedFilteredData, ...dateData };
    }
    const handleFilterSubmit = () => {
      cacheDispatch({ type: 'SET_ENABLE_SEARCH', payload: true });
        const data = handleSubmitData();
        cacheDispatch({ type: 'SET_SEARCH_QUERY', payload: data });
      
    };
    
  return (
    <>
   <Grid container direction='column' spacing={1} style={{ display: 'flex', flexDirection: 'row' , alignContent: 'space-between', justifyContent:'flex-end'}}>
    
    <Grid
        item
        container
        
        direction='row'
        style={{ backgroundColor: '#f4f4f4', width:'140px' }}
      >
        <Grid item>
          {showFilter === false && (
            <IconButton size='small' onClick={() => setShowFilter(true)}>
              <AddIcon fontSize='small' />
            </IconButton>
          )}
          {showFilter === true && (
            <IconButton size='small' onClick={() => setShowFilter(false)}>
              <RemoveIcon fontSize='small' />
            </IconButton>
          )}
        </Grid>
        <Grid item style={{ marginTop: 1 }}>
          <Typography
            variant='button'
            display='inline'
            style={{ marginLeft: 20 }}
          >
            Filter
          </Typography>
        </Grid>
      </Grid>
      <Grid
        item
        container
        style={{
            transform: showFilter === true ? 'scaleY(1)' : 'scaleY(0)',
            backgroundColor: ' #D9D9D9',
            marginTop:'10px',
            marginLeft:'20px',
            marginRight:'20px',
            padding:'15px 15px',
            transition: 'all 300ms ease-in-out',
            transformOrigin: 'top',
            //  visibility: showFilter === true ? 'none' : 'block',
            marginBottom: 0,
            //paddingBottom: 0,
            height: `${showFilter === true ? 'auto' : 0}`,
            borderRadius:'15px'
            // ' transition-timing-function': 'linear, step-end',
        }}
        >
    <Fragment>
    <Grid item container direction='row' spacing={3}style={{padding:'10px'}}>
    <Grid item container direction='row' spacing={2}>
        <Grid item>
        <Typography variant='subtitle2'>View all claims:</Typography>
        <Grid item  style={{background:'#F5F4F4',marginTop:'5px', padding:'5px 10px', borderRadius:'10px',textAlign:'center',alignItems: 'center', display: 'flex',}}>
                <FormDateFilter
                    disableFuture={true}
                    //variant='standard'
                    fieldId={'fromDate'}
                    selectedDate={fromDate}
                    onDateChange={handleDateChange}
                  />
                  <Grid  style={{marginTop:'5px', padding:'5px'}}>
                  <Typography variant='subtitle3' > To </Typography>
                  </Grid>
                  
                  <FormDateFilter
                    disableFuture={true}
                    // variant='standard'
                    fieldId={'toDate'}
                    selectedDate={toDate}
                    onDateChange={handleDateChange}
                    minDate={fromDate}
                    maxDate={Moment(fromDate).add(90, 'days')}
                    maxDateMessage='Date should not exceed 90 days.'

                    // minDateMessage={`Date should not be before ${fromDate}`}
                  />

        </Grid>
        </Grid>
        {/* <Grid  item >
            <Typography variant='subtitle2'>Insurer : </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"220px"}}>
            <FormMultiSelect 
                  placeholder='Select Insurer'
                  handleSelect={handleItemsSelect}
                  displayValue={'displayText'}
                  selectionLimit={10}
                  module={'claims'}
                  id={'insurer'}
                  selectedData={setSelectedData}
                  resetFilter={resetFilter}
                  setResetFilter={setResetFilter}
                  optionsData={insurerData}
              />
            </Grid>
        </Grid> */}
        <Grid  item >
            <Typography variant='subtitle2'>vNeuron Claim status :  </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"220px"}}>
                <FormMultiSelect 
                    placeholder='Select Claim status'
                    handleSelect={handleItemsSelect}
                    displayValue={'displayText'}
                    selectionLimit={10}
                    module={'claims'}
                    id='vneuronClaimStatus'
                   // size={'small'}
                    selectedData={setSelectedData}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    optionsData={ClaimStatus}
                />
            </Grid>
        </Grid>
        <Grid  item >
            <Typography variant='subtitle2'>Case Type : </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"220px"}}>
                <FormMultiSelect 
                     id='caseType'
                    placeholder='Select Case Type'
                    handleSelect={handleItemsSelect}
                    displayValue={'displayText'}
                    selectionLimit={10}
                    module={'claims'}
                   // size={'small'}
                    selectedData={setSelectedData}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    optionsData={caseTypeData}
                />
            </Grid>
        </Grid>

    </Grid>
   
    <Grid item container direction='row' spacing={3}>
    
        <Grid  item >
            <Typography variant='subtitle2'>vNeuron Procedures:  </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Procedure'
                    id='vneuronProcedureCode'
                    module={'procedures'}
                    selectionLimit={10}
                    handleSelect={handleItemsSelect}
                    displayValue={{
                      option1: 'procedure_code',
                      option2: 'name',
                    }}
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    //selectInsurer={props.selectInsurer}
                />
            </Grid>
        </Grid>
        <Grid  item >
            <Typography variant='subtitle2'>Insurer Procedures Name:  </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Procedure Name'
                    id='insurerProcedureName'
                    module={'batchs'}
                    selectionLimit={10}
                    handleSelect={handleItemsSelect}
                    displayValue='STRINGARRAY'
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    URL={'insurerProcedures'}
                    selectALL={true}
                   // selectInsurer={props.selectInsurer}
                />
            </Grid>
        </Grid>
        <Grid  item >
            <Typography variant='subtitle2'>Insurer Illness  Name:  </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Illness Name'
                    id='insurerIllnessName'
                    module={'batchs'}
                    handleSelect={handleItemsSelect}
                    displayValue='STRINGARRAY'
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    URL={'insurerIllness'}
                   // selectInsurer={props.selectInsurer}
                />
            </Grid>
        </Grid>
        <Grid  item >
            <Typography variant='subtitle2'>Insurer Claim  Status:  </Typography>
            <Grid item style={{background:'#F5F4F4',marginTop:'5px',  borderRadius:'10px',width:"280px"}}>
                <FormMultiSelect 
                    placeholder='Select Illness Name'
                    id='insurerClaimStatus'
                    module={'batchs'}
                    handleSelect={handleItemsSelect}
                    displayValue='STRINGARRAY'
                    selectedData={setSelectedData}
                    returnValue={'ALL'}
                    resetFilter={resetFilter}
                    setResetFilter={setResetFilter}
                    URL={'insurerStatus'}
                   // selectInsurer={props.selectInsurer}
                />
            </Grid>
        </Grid>
        
       
     </Grid>
     
        <Grid item container direction='row' spacing={2} style={{display: 'flex', justifyContent:'flex-end'}}>
            <Grid item>
            <FormButton
                buttonText='Filter'
                type='submit'
                disabled={error === true}
                handleButtonClick={handleFilterSubmit}
            />
            </Grid>
            <Grid item>
            <FormButton
                buttonText=' Reset Filter'
                type='submit'
                color='white !important'
                disabled={false}
                handleButtonClick={handleResetFilter}
            />
            </Grid>
        </Grid>
    
    </Grid>
   
   
    </Fragment>
   </Grid>
      

   </Grid>
   
   </>
  
  )
}
