import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IndexComponent } from './index/index.component';
import { AboutComponent } from './about/about.component';
import  { CoursesComponent }  from './courses/courses.component';
import { BlogComponent } from './blog/blog.component';
import { CertificateComponent } from './certificate/certificate.component';
import { ContactUsComponent } from './contact-us/contact-us.component';
import { CreateNewBranchComponent } from './create-new-branch/create-new-branch.component';
import { AdcaDetailsComponent } from './coures-details/adca-details/adca-details.component';
import { GalleryComponent } from './gallery/gallery.component';



const routes: Routes = [
  
  {path:'index', component: IndexComponent},
  {path:'about', component: AboutComponent},
  {path:'courses', component: CoursesComponent},
  {path:'blog', component: BlogComponent},
  {path:'certificate', component: CertificateComponent},
  {path:'gallery', component: GalleryComponent},
  {path:'contact', component:ContactUsComponent},
  {path:'join-branch', component:CreateNewBranchComponent},
 

  {path:'adca-details', component:AdcaDetailsComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PageRoutingModule { }
