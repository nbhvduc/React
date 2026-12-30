import { useCallback } from "react";
import { UpdateSalary } from "../adminFetchAPI/getAdminUpdateEmployeeApi";
import { UpdateRole } from "../adminFetchAPI/getAdminUpdateEmployeeApi";
import type {
    UpdateSalaryBody,
    updateRoleBody,
} from "../adminFetchAPI/getAdminUpdateEmployeeApi";

export function useAdminUpdateSalaryEmployee(employeeId: number) {
    const fetchAdminUpdateSalaryEmployee = useCallback(async (body: UpdateSalaryBody) => {
        await UpdateSalary(employeeId, body);
    }, [employeeId]);

    return {
        fetchAdminUpdateSalaryEmployee,
    };
}

export function useAdminUpdateRoleEmployee(employeeId: number) {
    const fetchAdminUpdateRoleEmployee = useCallback(async (body: updateRoleBody) => {
        await UpdateRole(employeeId, body);
    }, [employeeId]);

    return {
        fetchAdminUpdateRoleEmployee,
    };
}