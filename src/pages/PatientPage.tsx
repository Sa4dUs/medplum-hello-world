// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import { Alert, Loader, Paper, Tabs } from '@mantine/core';
import { getReferenceString } from '@medplum/core';
import type { Bundle, Patient } from '@medplum/fhirtypes';
import { PatientHeader, useMedplum, useResource } from '@medplum/react';
import { Fragment, useEffect, useState } from 'react';
import type { JSX } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router';
import { IframePreloader } from '../components/IframePreloader';

const HIGH_CKD_COLOR: '#fa5252' = '#fa5252';
const MODERATED_CKD_COLOR: '#fab005' = '#fab005';

const HIGH_THRESHOLD = 70;
const MODERATED_THRESHOLD = 40;

const HIGH_CKD_TITLE = 'CRITICAL ALERT: HIGH CKD RISK';
const MODERATED_CKD_TITLE = 'MODERATE CKD RISK';
const HIGH_CKD_MESSAGE_PREFIX = 'Chronic Kidney Disease (CKD) risk of';
const MODERATED_CKD_MESSAGE_PREFIX = 'CKD risk of';
const CKD_MESSAGE_SUFFIX_HIGH = '%. Immediate action is required.';
const CKD_MESSAGE_SUFFIX_MODERATED = '%. Close monitoring is recommended.';

export interface PatientPageContext {
  bundle: Bundle | undefined;
}

export function PatientPage(): JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { id } = useParams();
  const patient = useResource<Patient>({ reference: `Patient/${id}` });
  const [bundle, setBundle] = useState<Bundle | undefined>();
  const [loading, setLoading] = useState(true);
  const [patientId, setPatientId] = useState('');

  const [ckdPercentage, setCkdPercentage] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    medplum
      .readPatientEverything(id)
      .then((data) => {
        setBundle(data);
        const bundle = data;
        const entry = bundle?.entry ?? [];

        setPatientId(
          (entry
            .map((e) => e.resource)
            .filter((r) => r?.resourceType === 'Patient')
            .map((p) => p?.identifier?.[0]?.value)
            .filter((val) => val)
            .find(() => true) || '') as string
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, medplum]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const percentage = event.data?.ckdPercentage;

      if (typeof percentage === 'number') {
        setCkdPercentage(percentage);
        console.log('received: ', percentage);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  let alertMessage = null;
  let ckdNotificationColor: typeof HIGH_CKD_COLOR | typeof MODERATED_CKD_COLOR | null = null;

  if (ckdPercentage !== null) {
    if (ckdPercentage >= HIGH_THRESHOLD) {
      ckdNotificationColor = HIGH_CKD_COLOR;
      alertMessage = {
        title: HIGH_CKD_TITLE,
        message: `${HIGH_CKD_MESSAGE_PREFIX} ${ckdPercentage.toFixed(2)}${CKD_MESSAGE_SUFFIX_HIGH}`,
        color: 'red',
      };
    } else if (ckdPercentage >= MODERATED_THRESHOLD) {
      ckdNotificationColor = MODERATED_CKD_COLOR;
      alertMessage = {
        title: MODERATED_CKD_TITLE,
        message: `${MODERATED_CKD_MESSAGE_PREFIX} ${ckdPercentage.toFixed(2)}${CKD_MESSAGE_SUFFIX_MODERATED}`,
        color: 'yellow',
      };
    }
  }

  if (!patient || loading) {
    return <Loader />;
  }

  return (
    <Fragment key={getReferenceString(patient)}>
      {alertMessage && (
        <Alert title={alertMessage.title} color={alertMessage.color} variant="filled">
          {alertMessage.message}
        </Alert>
      )}

      <Paper>
        <PatientHeader patient={patient} />
        <Tabs onChange={(t) => navigate(`./${t}`)?.catch(console.error)} defaultValue="overview">
          <Tabs.List>
            <Tabs.Tab value="overview">Overview</Tabs.Tab>
            <Tabs.Tab value="timeline">Timeline</Tabs.Tab>
            <Tabs.Tab value="history">History</Tabs.Tab>

            <Tabs.Tab value="cdk">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {ckdNotificationColor && (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: ckdNotificationColor,
                      boxShadow: `0 0 4px ${ckdNotificationColor}`,
                    }}
                    title={`CKD Risk: ${ckdNotificationColor.toUpperCase()}`}
                  />
                )}
                CKD Prevention
              </div>
            </Tabs.Tab>
          </Tabs.List>
        </Tabs>
      </Paper>

      <IframePreloader id={patientId} />

      <Outlet context={{ bundle } satisfies PatientPageContext} />
    </Fragment>
  );
}
