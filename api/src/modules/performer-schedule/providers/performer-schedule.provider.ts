import { Connection } from "mongoose"
import { MONGO_DB_PROVIDER } from "src/kernel"
import { PerformerScheduleSchema } from "../schemas/performer-schedule.schema"

export const PERFORMER_SCHEDULE_PROVIDER = 'PERFORMER_SCHEDULE_PROVIDER'

export const performerScheduleProvider = [
    {
        provide: PERFORMER_SCHEDULE_PROVIDER,
        useFactory: (connection: Connection) => connection.model('performerSchedule', PerformerScheduleSchema),
        inject: [MONGO_DB_PROVIDER]
    }
]