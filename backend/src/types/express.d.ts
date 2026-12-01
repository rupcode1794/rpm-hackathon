import  type {IDevice} from "./deviceType.js"
declare global {
    namespace Express{
        interface Request {
            user ?: {userId : string}
            device ?: IDevice
        }
    }
}