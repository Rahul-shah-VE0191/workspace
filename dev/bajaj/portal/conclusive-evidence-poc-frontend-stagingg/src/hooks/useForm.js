import { useState } from "react";

export default function useForm (initialValues, submitCallback, validate) {
    const [fields, setFields] = useState(initialValues);

    const handleSubmit = (event) => {
        if (event) event.preventDefault();
        submitCallback();
    }

    const handleChange = (event) => {
        event.persist();
        setFields(fields => ({
            ...fields,
            [event.target.name]: event.target.value 
        }));
    }

    return {
        fields,
        handleChange, 
        handleSubmit
    };
}