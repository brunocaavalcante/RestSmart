import { HttpErrorResponse } from "@angular/common/http";
import { throwError } from "rxjs";

export abstract class BaseService {

    public serviceError = (error: any) => {
        console.error(error);
        return throwError(error);
    };
}