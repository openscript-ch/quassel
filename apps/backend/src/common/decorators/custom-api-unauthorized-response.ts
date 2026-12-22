import { ApiUnauthorizedResponse } from "@nestjs/swagger";
import { ErrorResponseDto } from "../dto/error.dto.js";

export const CustomApiUnauthorizedResponse = () => ApiUnauthorizedResponse({ type: ErrorResponseDto, description: "Unauthorized" });
