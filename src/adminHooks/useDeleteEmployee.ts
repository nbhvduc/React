import { useCallback } from "react";
import { DeleteEmployeeAPI } from "../adminFetchAPI/deleteEmployeeAPI";

export function useDeleteEmployee(employeeId: number) {
    const fetchDeleteEmployee = useCallback(async () => {
        await DeleteEmployeeAPI(employeeId);
    }, [employeeId]);

    return {
        fetchDeleteEmployee,
    };
}