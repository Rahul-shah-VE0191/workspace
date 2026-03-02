import React, { useState, useEffect } from 'react';
import { useParams} from 'react-router-dom';
import { IconButton, Button } from '@material-ui/core';
import Menu from '@material-ui/core/Menu';
import MenuItem from '@material-ui/core/MenuItem';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import AddIcon from '@material-ui/icons/Add';
import ArrowDropDownCircleOutlinedIcon from '@mui/icons-material/ArrowDropDownCircleOutlined';
import useApiFetch from '../../../hooks/useApiFetch';

export default function FormMenu(props) {
  const {
    id,
    fieldId,
    status = '',
    manualIcon = false,
    selectedOption = [],
  } = props;
  const { code = '' } = useParams();
  const apiFetch = useApiFetch();
  const [anchorEl, setAnchorEl] = useState(null);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState('none');
  const [name, setName] = useState("Select Insurer");
  const open = Boolean(anchorEl);

  useEffect(() => {
   
    setOptions(props.options || []);
   
  }, [props]);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMenuClick = (option) => {
   setName(option)
   props.selectOptionOnly === true ? props.handleMenuItemClick(option) : props.handleMenuItemClick(id, fieldId, option);
    setAnchorEl(null);
  };
  const checkIsDisabled = (option) => {
    const list = [
      { id: 'Name', value: 'attributeName' },
      { id: 'Value', value: 'valueExpression' },
      { id: 'Unit', value: 'attributeUnit' },
    ];
   
    const selectedVal = list.find((item) => item.id === option);
    
    
    return option === 'Pause'
      ? status === 'IN_PROCESSING' || status === 'CREATED'
        ? false
        : true
      : option === 'Resume'
      ? status === 'PAUSED'
        ? false
        : true
      : option === 'Name' || option === 'Value' || option === 'Unit'
      ? selectedOption.includes(selectedVal && selectedVal.value)
        ? true
        : false    
      : false
  };

  return (
    <div>
      <IconButton
        aria-label='more'
        aria-controls='form-menu'
        aria-haspopup='true'
        disabled={props.disabled || false}
        onClick={handleClick}
      >
        {props.selectOptionOnly === true ? 

          (
            <Button 
            style={props.name  !== 'Select actions for the batch'?{width:160}:{width:'280px',padding:'7px'}} 
            variant={props.name  !== 'Actions' && props.name  !== 'Select actions for the batch' && props.name !== 'Retry'? "outlined": 'contained' }  
            size={props.size ||'small' }
            color={props.name  !== 'Select actions for the batch' ?'primary' : 'gray'}
            //color={props.name  !== 'Actions'&& props.name  !== 'Select actions for the batch'?"primary":'grey' }
            endIcon={<ArrowDropDownCircleOutlinedIcon />}
            >
           {props.name || name}
          </Button>
            )
        
        // :props.selectOptionForBatchDialog === true 
        // ? (
        //   <Button style={{}}></Button>
        // )
        :(
        manualIcon=== true ? (
          <Button variant='outlined' size='small' startIcon={<AddIcon />}>
            Add
          </Button>
        ) : 
        (
          <MoreVertIcon />
        )
        )
      }
      </IconButton>
      <Menu
        id='form-menu'
        anchorEl={anchorEl}
        keepMounted
        open={open}
        onClose={handleClose}
        PaperProps={{
          style: {
            minWidth: '10ch',
           
          },
        }}
      >
        {options.map((option) => {
          const isDisabled = checkIsDisabled(option);
          
          return (
            <MenuItem
              key={option}
              selected={option === selected}
              onClick={(e) => handleMenuClick(option)}
              disabled={ isDisabled}
            >
              {option}
            </MenuItem>
          );
        })}
      </Menu>
    </div>
  );
}
