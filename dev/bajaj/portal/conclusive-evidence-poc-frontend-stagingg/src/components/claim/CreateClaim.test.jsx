import React from 'react';
//import axios from 'axios';
import { act, render, screen, fireEvent, within } from '@testing-library/react';
//import { act } from 'test/utils/createClientRender';
import userEvent from '@testing-library/user-event';


import CreateClaim from './CreateClaim';

describe('Create Claim', () => {

    test("should display 'age' and 'children #' when 'hysterectomy' procedure is selected", async () => {
        render(<CreateClaim />);

        expect(screen.queryByRole('textbox', { name: /patient age/i })).toBeNull();
        expect(screen.queryByRole('textbox',  { name: /children #/i })).toBeNull();

        // select hysterectomy
        fireEvent.mouseDown(screen.getByLabelText(/clinical procedure/i));
        const options = screen.getAllByRole('option');
        fireEvent.click(options[1]);
        
        expect(screen.getByRole('button', { name: /hysterectomy/i })).toBeInTheDocument;
        expect(screen.queryByRole('textbox', { name: /patient age/i })).not.toBeNull();
        expect(screen.queryByRole('textbox', { name: /children #/i })).not.toBeNull();
    });

    test("should not display 'age' and 'children #' when procedure other than 'hysterectomy' is selected", async () => {
        render(<CreateClaim />);

        expect(screen.queryByRole('textbox', { name: /patient age/i })).toBeNull();
        expect(screen.queryByRole('textbox',  { name: /children #/i })).toBeNull();

        // select total knee replacement
        fireEvent.mouseDown(screen.getByLabelText(/clinical procedure/i));
        let options = screen.getAllByRole('option');
        fireEvent.click(options[2]); 
        
        expect(screen.getByRole('button', { name: /total knee/i })).toBeInTheDocument;
        expect(screen.queryByRole('textbox', { name: /patient age/i })).toBeNull();
        expect(screen.queryByRole('textbox', { name: /children #/i })).toBeNull();
    });
});