import { File, Paths } from 'expo-file-system'

// Only the file name is stored, because the documents path changes between app updates on iOS.
export async function savePhoto(uri: string, prefix = 'avatar') {

  const source = new File(uri)
  const fileName = `${prefix}-${Date.now()}${source.extension || '.jpg'}`

  await source.copy(new File(Paths.document, fileName))

  return fileName

}

export function photoUri(photo: string) {

  return photo.includes('/') ? photo : new File(Paths.document, photo).uri

}

export function deletePhoto(fileName: string) {

  const file = new File(Paths.document, fileName)

  if (file.exists) file.delete()

}