import {
  Button,
  Checkbox,
  DateFormatter,
  Divider,
  getWeekFormatter,
  isNotEmpty,
  Select,
  Stack,
  Title,
  useForm,
  WeekPickerInput,
} from "@quassel/ui";
import { createFileRoute } from "@tanstack/react-router";
import { i18n } from "../../../../stores/i18n";
import { useStore } from "@nanostores/react";
import { $api } from "../../../../stores/api";
import { operations } from "../../../../api.gen";
import { useSuspenseQuery } from "@tanstack/react-query";
import { formatDate, getWeek } from "@quassel/utils";

type FormValues = NonNullable<operations["ReportsController_get"]["parameters"]["query"]>;

export const Route = createFileRoute("/_auth/administration/reports/")({
  component: AdministrationReportsIndex,
});

const messages = i18n("AdministrationReportsIndexRoute", {
  exportAction: "Export",
  fullExport: "Full Export",
  lastPeriod: "Last Period",
  weekStart: "Week cutoff",
  studyPlaceholder: "Select a study",
  week: "Week",
});

function AdministrationReportsIndex() {
  const t = useStore(messages);

  const f = useForm<FormValues>({
    validate: {
      studyId: isNotEmpty(),
    },
    initialValues: {
      studyId: "",
      lastPeriod: false,
      cutoffDate: undefined,
    },
  });

  const formatter: DateFormatter = (input) => {
    if (input.type === "default" && typeof input.date === "string") {
      return `${t.week} ${getWeek(input.date)}: ${formatDate(input.date, "DD.MM.YYYY")}`;
    }
    return getWeekFormatter(1)(input);
  };

  const studies = useSuspenseQuery($api.queryOptions("get", "/studies"));
  const { downloadFile, isDownloading } = $api.useDownload("/reports", "bla blab bla", { params: { query: f.getValues() } });

  return (
    <form onSubmit={f.onSubmit(downloadFile)}>
      <Stack>
        <Title order={4}>Evaluated language exposure</Title>
        <Select
          {...f.getInputProps("studyId")}
          label={t.studyPlaceholder}
          data={studies.data.map((s) => ({ label: s.title, value: s.id.toString() }))}
          required
        />
        <Divider label="Options" labelPosition="left" />
        <WeekPickerInput
          fullWidth
          placeholder={t.weekStart}
          key={f.key("cutoffDate")}
          {...f.getInputProps("cutoffDate")}
          clearable
          allowDeselect
          valueFormatter={(input) => formatter(input)}
          disabled={!!f.getValues().lastPeriod}
        />
        <Checkbox
          label={t.lastPeriod}
          key={f.key("lastPeriod")}
          {...f.getInputProps("lastPeriod", { type: "checkbox" })}
          disabled={!!f.getValues().cutoffDate}
        />
        <Button type="submit" loading={isDownloading}>
          {t.exportAction}
        </Button>
      </Stack>
    </form>
  );
}
