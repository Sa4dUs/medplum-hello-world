// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import { Title } from '@mantine/core';
import { Document } from '@medplum/react';
import type { JSX } from 'react';
import { useOutletContext } from 'react-router';
import { PatientPageContext } from '../pages/PatientPage';
import { getConfig } from '../config';

export function CkdDashboardTab(): JSX.Element {
  const { bundle } = useOutletContext<PatientPageContext>();

  const entry = bundle?.entry ?? [];

  const id = (entry
    .map((e) => e.resource)
    .filter((r) => r?.resourceType === 'Patient')
    .map((p) => p?.identifier?.[0]?.value)
    .filter((val) => val)
    .find(() => true) || '') as string;

  const dashboardUrl = `${getConfig().api_url}/dashboard/${id}`;

  return (
    <Document>
      <Title order={3} mb="xl">
        CKD Prevention
      </Title>
      <iframe
        src={dashboardUrl}
        title={`CKD Dashboard`}
        style={{
          width: '100%',
          height: '65vh',
          border: 'none',
          overflow: 'hidden',
        }}
      />
    </Document>
  );
}
