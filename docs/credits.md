# Image credits

The opening panorama is an AI-generated illustration of a winter in Kashmir. The destination photos below are used under the [Unsplash License](https://unsplash.com/license).

- Gulmarg by [Digjot Singh](https://unsplash.com/@digjot) on [Unsplash](https://unsplash.com/photos/Vkkg9XoUcZI)
- Manali by [Esha Verma](https://unsplash.com/@eshaverma) on [Unsplash](https://unsplash.com/photos/Tv3Vr1ikRyU)
- Udaipur by [Jainam Mehta](https://unsplash.com/@jainam09) on [Unsplash](https://unsplash.com/photos/AVFjDGbqiqE)
- Goa by [Abdullah Ahmad](https://unsplash.com/@thefinalshot) on [Unsplash](https://unsplash.com/photos/G5_mgk5NdEo)
- Munnar by [Nandhu Kumar](https://unsplash.com/@nandhukumarndd) on [Unsplash](https://unsplash.com/photos/VJRTZNYNE4E)
- Auli by [Amit Shaw](https://unsplash.com/@a4amit) on [Unsplash](https://unsplash.com/photos/Ce-kskvzAAE)
- Jaipur by [Dexter Fernandes](https://unsplash.com/@bleachedhuman) on [Unsplash](https://unsplash.com/photos/y97sM41-g9k)
- Shimla by [Upkar Mahto](https://unsplash.com/@upkar) on [Unsplash](https://unsplash.com/photos/QIFZPMHi0Z0)
- Jaisalmer by [Abhijith P](https://unsplash.com/@abhijith_p) on [Unsplash](https://unsplash.com/photos/CuFFd7TqZig)
- Darjeeling by [Aashh Subba](https://unsplash.com/@aashh_subba) on [Unsplash](https://unsplash.com/photos/rQmMDWPFUUo)
- Alleppey by [Abhishek Prasad](https://unsplash.com/@whatsabhidoing) on [Unsplash](https://unsplash.com/photos/ayFW56Rz5Cs)
- Ooty by [mugi jo](https://unsplash.com/@mugijo) on [Unsplash](https://unsplash.com/photos/6qUltw7SjzM)
- Pondicherry by [Krishnaja](https://unsplash.com/@krishnaja) on [Unsplash](https://unsplash.com/photos/UnQNMxQaqR0)
- Rishikesh by [Travel With Enfield](https://unsplash.com/@travelwithenfield) on [Unsplash](https://unsplash.com/photos/mxoH7NtRJA8)

## Updating photos

Keep the original WebP files in `public/images` and their smaller copies in `src/thumbs`, using the destination ID as the filename. Vite bundles the smaller copies with the app so cards work even if later image requests fail. The large views display the same copy until the full-resolution image loads.

To refresh the small copies with ImageMagick, run this from the project root.

```sh
for file in public/images/*.webp; do
  convert "$file" -resize '544x640>' -strip -quality 72 "src/thumbs/${file##*/}"
done
```
