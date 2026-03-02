import React from 'react';
import PropTypes from 'prop-types';
import { Button } from '@material-ui/core';
import AddCircleIcon from '@material-ui/icons/Add';

function FormCreateButton(props) {
  const handleClick = () => {
    props.handleButtonClick();
  };

  return (
    <React.Fragment>
      <Button
        variant='contained'
        color='primary'
        disabled={props.disabled || false}
        style={{ margin: 10 }}
        startIcon={<AddCircleIcon />}
        onClick={handleClick}
      >
        {props.buttonText || 'Submit'}
      </Button>
    </React.Fragment>
  );
}

export default FormCreateButton;
