import { Module, forwardRef } from "@nestjs/common";
import { MongoDBModule } from "src/kernel";
import { AuthModule } from "../auth/auth.module";
import { PerformerScheduleService } from "./services";
import { PerformerScheduleController } from "./controllers";
import { performerScheduleProvider } from "./providers";
import { PerformerModule } from "../performer/performer.module";

@Module({
    imports: [
        MongoDBModule,
        forwardRef(() => AuthModule),
        forwardRef(() => PerformerModule)
    ],
    providers: [
        ...performerScheduleProvider,
        PerformerScheduleService
    ],
    controllers: [
        PerformerScheduleController
    ],
    exports: [
        ...performerScheduleProvider,
        PerformerScheduleService
    ]
})

export class PerformerScheduleModule {}