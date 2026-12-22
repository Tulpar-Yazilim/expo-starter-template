import { Alert, Linking } from 'react-native';

import { ensurePermission } from '@/lib/ensure-permission';

const answer = (granted: boolean, canAskAgain: boolean) => async () => ({
  granted,
  canAskAgain,
});

describe('ensurePermission', () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();

  beforeEach(() => jest.clearAllMocks());

  it('says nothing when granted', async () => {
    expect(await ensurePermission(answer(true, true), 'why')).toBe(true);
    expect(alert).not.toHaveBeenCalled();
  });

  it('only explains while the system can still ask', async () => {
    expect(await ensurePermission(answer(false, true), 'why')).toBe(false);
    expect(alert).toHaveBeenCalledWith('why');
  });

  it('leads to the settings once the system no longer asks', async () => {
    expect(await ensurePermission(answer(false, false), 'why')).toBe(false);
    alert.mock.calls[0][2]?.[1].onPress?.();
    expect(openSettings).toHaveBeenCalledTimes(1);
  });
});
