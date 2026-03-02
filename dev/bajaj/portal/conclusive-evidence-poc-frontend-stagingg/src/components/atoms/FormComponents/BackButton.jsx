import React from 'react';
import { useHistory } from 'react-router-dom';
import { Button } from '@material-ui/core';

export default function BackButton() {
  const history = useHistory();
  return (
    <Button
      variant='contained'
      color='default'
      disableElevation
      onClick={() => {
        history.goBack();
      }}
    >
      Back
    </Button>
  );
}
