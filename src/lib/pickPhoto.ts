export async function pickNotePhoto() {

  const { launchImageLibraryAsync } = await import('expo-image-picker')
  const result = await launchImageLibraryAsync({ mediaTypes: 'images', allowsEditing: true, quality: 0.8 })

  return result.canceled ? null : result.assets[0].uri

}

export async function pickPhoto() {

  // Loaded on demand, so builds made before this module was added still open the onboarding.
  const { launchImageLibraryAsync } = await import('expo-image-picker')

  const result = await launchImageLibraryAsync({

    mediaTypes: 'images',
    allowsEditing: true,
    aspect: [1, 1],
    shape: 'oval',
    quality: 0.8,

  })

  return result.canceled ? null : result.assets[0].uri

}